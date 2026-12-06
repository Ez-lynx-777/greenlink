import { adminDb } from "./_firebaseAdmin.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  try {
    const snap = await adminDb
      .collection("users")
      .where("frozen", "==", false)
      .orderBy("points", "desc")
      .limit(20)
      .get();

    const rows = snap.docs.map((d, i) => {
      const u = d.data();
      return {
        rank: i + 1,
        uid: d.id,
        name: u.displayName || "GreenLinker",
        points: u.points || 0,
        co2Saved: u.co2Saved || 0,
      };
    });
    res.setHeader("Cache-Control", "s-maxage=30");
    return res.status(200).json({ rows });
  } catch (err) {
    console.error("leaderboard error:", err);
    return res.status(500).json({ error: "Could not load leaderboard" });
  }
}
