import { adminAuth, adminDb } from "../_firebaseAdmin.js";

async function requireAdmin(req) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  if (!token) throw new Error("Missing token");
  const decoded = await adminAuth.verifyIdToken(token);
  if (decoded.email !== process.env.ADMIN_EMAIL) throw new Error("Not admin");
  return decoded;
}

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  try {
    await requireAdmin(req);
    const [rejections, recent] = await Promise.all([
      adminDb.collection("rejections").orderBy("at", "desc").limit(30).get(),
      adminDb.collection("submissions").orderBy("at", "desc").limit(30).get(),
    ]);
    return res.status(200).json({
      rejections: rejections.docs.map((d) => ({ id: d.id, ...d.data(), at: d.data().at?.toMillis?.() || null })),
      recent: recent.docs.map((d) => ({ id: d.id, ...d.data(), at: d.data().at?.toMillis?.() || null })),
    });
  } catch (err) {
    return res.status(err.message === "Not admin" ? 403 : 401).json({ error: err.message });
  }
}
