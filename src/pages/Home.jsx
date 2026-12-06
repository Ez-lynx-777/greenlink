import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Leaf, Coins, ShieldCheck, TrendingUp, Users } from "lucide-react";

const words = ["Recycle", "for", "real.", "Earn", "for", "real."];
const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const word = { hidden: { y: "110%" }, show: { y: 0, transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] } } };
const float = (delay) => ({ animate: { y: [0, -14, 0] }, transition: { repeat: Infinity, duration: 4, ease: "easeInOut", delay } });

const features = [
  { icon: ShieldCheck, title: "Server-verified points", body: "The browser can never add coins. Every reward is minted on the server after AI checks." },
  { icon: Coins, title: "3 logs per day", body: "Daily cap plus a 4-hour cooldown per bin code stop abuse. Suspicious submissions go to admin review." },
  { icon: TrendingUp, title: "Live leaderboard", body: "Weekly and all-time rankings across your campus." },
  { icon: Users, title: "Built for colleges", body: "Verified campus email, bin QR codes, and admin approval." },
];

export default function Home() {
  return (
    <>
      <header className="hero">
        <div className="wrap hero-grid">
          <div>
            <motion.h1 className="hero-title" variants={container} initial="hidden" animate="show">
              {words.map((w, i) => (
                <span className="mask" key={i}>
                  <motion.span className={i >= 3 ? "brand" : ""} variants={word} style={{ display: "inline-block" }}>{w}&nbsp;</motion.span>
                </span>
              ))}
            </motion.h1>
            <motion.p className="lead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
              GreenLink checks that you really recycled, then pays you in Green Coins you can spend at shops near your campus.
            </motion.p>
            <motion.div className="cta" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
              <Link className="btn" to="/login">Start earning <ArrowRight size={18} /></Link>
              <a className="btn btn-ghost" href="#how">See how it works</a>
            </motion.div>
          </div>
          <motion.div className="orb" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4, duration: 0.8 }}>
            <motion.div className="coin c1" {...float(0)}><Coins size={26} /></motion.div>
            <motion.div className="coin c2" {...float(1)}><Coins size={20} /></motion.div>
            <motion.div className="coin c3" {...float(2)}><Coins size={22} /></motion.div>
            <div className="orb-core"><Leaf size={64} /></div>
          </motion.div>
        </div>
      </header>

      <section id="how" className="wrap" style={{ padding: "70px 0" }}>
        <h2 style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", marginBottom: 14 }}>How it works</h2>
        <p style={{ marginBottom: 36 }}>No before/after tricks. No points for showing a dirty area.</p>
        <div className="dash-grid">
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title} className="card">
              <Icon size={26} color="var(--brand)" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: "1.15rem", marginBottom: 8 }}>{title}</h3>
              <p style={{ fontSize: "0.95rem" }}>{body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
