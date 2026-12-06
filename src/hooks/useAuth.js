import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
export default function useAuth() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u) { setProfile(null); setLoading(false); return; }
      const ref = doc(db, "users", u.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        const fresh = { displayName: u.displayName || u.email.split("@")[0], email: u.email, points: 0, co2Saved: 0, submissionsToday: 0, lastSubmitDate: "", role: "user", frozen: false, createdAt: serverTimestamp() };
        await setDoc(ref, fresh); setProfile(fresh);
      } else { setProfile(snap.data()); }
      setLoading(false);
    });
  }, []);
  return { user, profile, loading };
}
