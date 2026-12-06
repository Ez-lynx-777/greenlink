import { adminAuth, adminDb } from "../_firebaseAdmin.js";

async function requireAdmin(req) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  if (!token) throw new Error("Missing token");
  const decoded = await adminAuth.verifyIdToken(token);
  if (decoded.email !== process.env.ADMIN_EMAIL) throw new Error("Not admin");
  return decoded;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    await requireAdmin(req);
    const { uid, frozen } = req.body || {};
    if (!uid || typeof frozen !== "boolean") return res.status(400).json({ error: "uid and frozen required" });
    await adminDb.collection("users").doc(uid).update({ frozen });
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(err.message === "Not admin" ? 403 : 401).json({ error: err.message });
  }
}
