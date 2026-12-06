import { useEffect, useState } from "react";
import { ShieldAlert, Snowflake } from "lucide-react";
import useAuth from "../hooks/useAuth";
import { getIdToken } from "../lib/firebase";
import Toast from "../components/Toast";
export default function Admin() {
  const { profile } = useAuth(); const [data, setData] = useState({ rejections: [], recent: [] }); const [loading, setLoading] = useState(true); const [toast, setToast] = useState({ message: "", type: "success" });
  useEffect(() => { (async () => { try { const token = await getIdToken(); const res = await fetch("/api/admin/pending", { headers: { Authorization: "Bearer " + token } }); const d = await res.json(); if (res.ok) setData(d); } catch {} finally { setLoading(false); } })(); }, []);
  return (
    <main className="wrap dash">
      <h1 style={{ display: "flex", alignItems: "center", gap: 10 }}><ShieldAlert size={28} color="var(--accent)" /> Admin</h1>
      <p>Signed in as {profile?.email}</p>
      {loading ? <p>Loading…</p> : (<><h2 style={{ marginTop: 30 }}>Recent submissions</h2><table className="admin-table"><thead><tr><th>UID</th><th>Bin</th><th>Points</th></tr></thead><tbody>{data.recent.map((r) => (<tr key={r.id}><td>{r.uid?.slice(0, 8)}…</td><td>{r.binCode}</td><td>+{r.pointsAwarded}</td></tr>))}</tbody></table></>)}
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "success" })} />
    </main>
  );
}
