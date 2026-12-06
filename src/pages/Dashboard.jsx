import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, Coins, Leaf, RefreshCw } from "lucide-react";
import useAuth from "../hooks/useAuth";
import { getIdToken } from "../lib/firebase";
import Toast from "../components/Toast";
export default function Dashboard() {
  const { profile } = useAuth();
  const [stream, setStream] = useState(null); const [photo, setPhoto] = useState(null); const [binCode, setBinCode] = useState(""); const [busy, setBusy] = useState(false); const [toast, setToast] = useState({ message: "", type: "success" });
  const videoRef = useRef(null); const canvasRef = useRef(null);
  async function startCamera() { setPhoto(null); try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }); setStream(s); if (videoRef.current) videoRef.current.srcObject = s; } catch { setToast({ message: "Camera denied.", type: "error" }); } }
  function capture() { const v = videoRef.current; if (!v || !v.videoWidth) return; const canvas = canvasRef.current; canvas.width = v.videoWidth; canvas.height = v.videoHeight; canvas.getContext("2d").drawImage(v, 0, 0); setPhoto(canvas.toDataURL("image/jpeg", 0.7)); stream?.getTracks().forEach((t) => t.stop()); setStream(null); }
  async function submit() {
    if (!photo || !binCode.trim()) return setToast({ message: "Photo and bin code required.", type: "error" });
    setBusy(true);
    try {
      const token = await getIdToken(); if (!token) throw new Error("Please log in.");
      const res = await fetch("/api/verify", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ photo, binCode: binCode.trim() }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || "Verification failed");
      setToast({ message: `Verified! +${data.pointsAwarded} coins, ${data.co2Saved}g CO₂ saved.`, type: "success" }); setPhoto(null); setBinCode("");
    } catch (err) { setToast({ message: err.message, type: "error" }); } finally { setBusy(false); }
  }
  return (
    <main className="wrap dash">
      <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: "clamp(1.8rem, 4vw, 2.4rem)" }}>Hi {profile?.displayName || "there"} 🌿</motion.h1>
      <div className="dash-grid">
        <div className="card stat-card"><div className="label">Green Coins</div><div className="value coin">{profile?.points || 0}</div></div>
        <div className="card stat-card"><div className="label">CO₂ saved</div><div className="value green">{profile?.co2Saved || 0}<span style={{ fontSize: "0.9rem", marginLeft: 6 }}>g</span></div></div>
      </div>
      <div className="scan-area" style={{ marginTop: 26 }}>
        {!stream && !photo && (<><Camera size={36} color="var(--brand)" style={{ margin: "0 auto" }} /><p>Take a live photo of the bin.</p><button className="btn" onClick={startCamera}><Camera size={16} /> Open camera</button></>)}
        {stream && (<><video ref={videoRef} autoPlay playsInline muted /><div style={{ display: "flex", gap: 10, justifyContent: "center" }}><button className="btn" onClick={capture}>Capture</button><button className="btn btn-ghost" onClick={() => { stream.getTracks().forEach((t) => t.stop()); setStream(null); }}>Cancel</button></div></>)}
        {photo && (<><img src={photo} alt="Captured" className="preview" /><button className="btn btn-ghost" onClick={startCamera}><RefreshCw size={15} /> Retake</button></>)}
        <div className="field" style={{ textAlign: "left", maxWidth: 360, margin: "0 auto", width: "100%" }}><label>Bin code</label><input value={binCode} onChange={(e) => setBinCode(e.target.value)} placeholder="e.g. LIB-A2" maxLength={12} /></div>
        <button className="btn" onClick={submit} disabled={busy || !photo || !binCode.trim()}>{busy ? "Verifying…" : "Submit"}</button>
      </div>
      <canvas ref={canvasRef} style={{ display: "none" }} />
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "success" })} />
    </main>
  );
}
