import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase";
import { Leaf } from "lucide-react";

export default function Login() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      if (mode === "login") await signInWithEmailAndPassword(auth, email, password);
      else await createUserWithEmailAndPassword(auth, email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.code.replace("auth/", "").replaceAll("-", " "));
    } finally { setBusy(false); }
  }

  async function google() {
    setError("");
    try {
      await signInWithPopup(auth, googleProvider);
      navigate("/dashboard");
    } catch (err) {
      setError(err.code.replace("auth/", "").replaceAll("-", " "));
    }
  }

  return (
    <main className="auth-box">
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span className="logo-mark"><Leaf size={18} /></span>
        <h1 style={{ fontSize: "1.5rem" }}>{mode === "login" ? "Welcome back" : "Create account"}</h1>
      </div>
      <form className="form" onSubmit={submit}>
        <div className="field">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label>Password (6+ chars)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
        </div>
        <button className="btn" type="submit" disabled={busy}>{busy ? "Wait…" : mode === "login" ? "Log in" : "Sign up"}</button>
      </form>
      <div className="divider">or</div>
      <button className="btn btn-ghost" onClick={google} type="button">Continue with Google</button>
      {error && <p className="err">{error}</p>}
    </main>
  );
}
