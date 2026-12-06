import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Leaf } from "lucide-react";
import useAuth from "../hooks/useAuth";
export default function Leaderboard() {
  const { user } = useAuth(); const [rows, setRows] = useState([]); const [loading, setLoading] = useState(true);
  useEffect(() => { (async () => { try { const res = await fetch("/api/leaderboard"); const data = await res.json(); if (res.ok) setRows(data.rows || []); } catch {} finally { setLoading(false); } })(); }, []);
  return (
    <main className="wrap dash">
      <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "clamp(1.8rem, 4vw, 2.4rem)" }}><Trophy size={28} color="var(--accent)" /> Leaderboard</motion.h1>
      {loading ? <p>Loading…</p> : (
        <div className="card leaderboard">
          {rows.map((r) => (<div key={r.uid} className={"leader-row" + (user && user.uid === r.uid ? " you" : "")}><div className="rank">#{r.rank}</div><div><div style={{ fontWeight: 600 }}>{r.name}</div><div style={{ fontSize: "0.85rem", color: "var(--mute)" }}><Leaf size={12} /> {r.co2Saved}g CO₂ saved</div></div><div className="pts">{r.points} pts</div></div>))}
        </div>
      )}
    </main>
  );
}
