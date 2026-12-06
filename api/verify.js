import { adminAuth, adminDb, FieldValue } from "./_firebaseAdmin.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import crypto from "crypto";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const DAILY_CAP = parseInt(process.env.DAILY_CAP || "3", 10);
const COOLDOWN_HOURS = parseFloat(process.env.COOLDOWN_HOURS || "4");
const POINTS_PER_LOG = parseInt(process.env.POINTS_PER_LOG || "10", 10);
const CO2_PER_LOG = parseInt(process.env.CO2_PER_LOG || "42", 10);

function todayKey() {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

function hashPhoto(base64) {
  return crypto.createHash("sha256").update(base64).digest("hex");
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    // 1. Auth check
    const authHeader = req.headers.authorization || "";
    const token = authHeader.replace("Bearer ", "");
    if (!token) return res.status(401).json({ error: "Missing auth token" });
    const decoded = await adminAuth.verifyIdToken(token);
    const uid = decoded.uid;

    // 2. Input check
    const { photo, binCode } = req.body || {};
    if (!photo || !binCode) return res.status(400).json({ error: "Photo and binCode required" });
    if (!photo.startsWith("data:image/")) return res.status(400).json({ error: "Invalid photo" });
    if (photo.length > 3_000_000) return res.status(413).json({ error: "Photo too large (max ~2MB after compression)" });

    // 3. Load user
    const userRef = adminDb.collection("users").doc(uid);
    const userSnap = await userRef.get();
    if (!userSnap.exists) return res.status(404).json({ error: "User profile not found" });
    const user = userSnap.data();
    if (user.frozen) return res.status(403).json({ error: "Account frozen. Contact admin." });

    // 4. Daily cap
    const today = todayKey();
    const sameDay = user.lastSubmitDate === today;
    if (sameDay && (user.submissionsToday || 0) >= DAILY_CAP) {
      return res.status(429).json({ error: `Daily limit reached (${DAILY_CAP}/day). Try again tomorrow.` });
    }

    // 5. Cooldown per bin code
    const binRef = adminDb.collection("binCooldowns").doc(`${uid}_${binCode}`);
    const binSnap = await binRef.get();
    if (binSnap.exists) {
      const last = binSnap.data().at?.toMillis?.() || 0;
      const hoursSince = (Date.now() - last) / 3_600_000;
      if (hoursSince < COOLDOWN_HOURS) {
        const wait = (COOLDOWN_HOURS - hoursSince).toFixed(1);
        return res.status(429).json({ error: `This bin was already used. Try another bin or wait ${wait}h.` });
      }
    }

    // 6. Duplicate photo check
    const photoHash = hashPhoto(photo);
    const dupRef = adminDb.collection("photoHashes").doc(photoHash);
    if ((await dupRef.get()).exists) {
      return res.status(409).json({ error: "This photo was already submitted. Take a new one." });
    }

    // 7. Gemini Vision check
    const base64Data = photo.split(",")[1];
    const mimeType = photo.match(/data:(image\/[^;]+);/)?.[1] || "image/jpeg";
    let verdict = { isRecycling: false, reason: "unknown" };

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent([
        {
          text: `You are verifying a photo submitted for a recycling reward program.
Look at the image and answer in strict JSON only, no markdown:

{"isRecycling": true|false, "reason": "<short reason>"}

Answer isRecycling=true ONLY if the image clearly shows recyclable waste (bottle, can, paper, cardboard, plastic container) inside or at a recycling bin. It must be a real-world photo, not a screenshot, not a monitor, not a phone screen, not a printed photo, not a stock image, not a drawing. If you see screen glare, pixel grid, or UI elements, answer false.`,
        },
        { inlineData: { data: base64Data, mimeType } },
      ]);
      const raw = result.response.text().trim().replace(/```json|```/g, "").trim();
      verdict = JSON.parse(raw);
    } catch (err) {
      console.error("Gemini error:", err.message);
      return res.status(502).json({ error: "AI check unavailable. Try again in a minute." });
    }

    if (!verdict.isRecycling) {
      // Log rejection for admin, but do not award points
      await adminDb.collection("rejections").add({
        uid,
        binCode,
        reason: verdict.reason || "not recycling",
        photoHash,
        at: FieldValue.serverTimestamp(),
      });
      return res.status(422).json({ error: `Photo rejected: ${verdict.reason || "not a valid recycling photo"}` });
    }

    // 8. Mint points server-side (atomic)
    const batch = adminDb.batch();

    batch.update(userRef, {
      points: FieldValue.increment(POINTS_PER_LOG),
      co2Saved: FieldValue.increment(CO2_PER_LOG),
      submissionsToday: sameDay ? FieldValue.increment(1) : 1,
      lastSubmitDate: today,
      lastSubmitAt: FieldValue.serverTimestamp(),
    });

    batch.set(binRef, { at: FieldValue.serverTimestamp(), binCode });

    batch.set(dupRef, { uid, at: FieldValue.serverTimestamp() });

    const logRef = adminDb.collection("submissions").doc();
    batch.set(logRef, {
      uid,
      binCode,
      photoHash,
      pointsAwarded: POINTS_PER_LOG,
      co2Saved: CO2_PER_LOG,
      status: "approved",
      aiReason: verdict.reason,
      at: FieldValue.serverTimestamp(),
    });

    await batch.commit();

    return res.status(200).json({
      ok: true,
      pointsAwarded: POINTS_PER_LOG,
      co2Saved: CO2_PER_LOG,
      newTotal: (user.points || 0) + POINTS_PER_LOG,
    });
  } catch (err) {
    console.error("verify error:", err);
    return res.status(500).json({ error: "Server error. Try again." });
  }
}
