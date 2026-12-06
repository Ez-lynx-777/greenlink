import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Leaf, Menu, X, LogOut } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import useAuth from "../hooks/useAuth";
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  async function logout() { await signOut(auth); navigate("/"); setOpen(false); }
  return (
    <nav className="nav">
      <div className="wrap nav-row">
        <Link to="/" className="logo" onClick={() => setOpen(false)}><span className="logo-mark"><Leaf size={18} /></span>GreenLink</Link>
        <div className={"nav-links" + (open ? " open" : "")}>
          <a href="/#how" onClick={() => setOpen(false)}>How it works</a>
          <Link to="/leaderboard" onClick={() => setOpen(false)}>Leaderboard</Link>
          {user ? (<><Link to="/dashboard" onClick={() => setOpen(false)}>Dashboard{profile ? ` · ${profile.points || 0} pts` : ""}</Link><button className="btn btn-sm btn-ghost" onClick={logout}><LogOut size={15} /> Log out</button></>) : (<Link to="/login" className="btn btn-sm" onClick={() => setOpen(false)}>Log in</Link>)}
        </div>
        <button className="menu-btn" onClick={() => setOpen(!open)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
    </nav>
  );
}
