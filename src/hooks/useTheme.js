import { useEffect, useState } from "react";
function initial() {
  try { const saved = localStorage.getItem("gl-theme"); if (saved === "light" || saved === "dark") return saved; } catch {}
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
export default function useTheme() {
  const [theme, setTheme] = useState(initial);
  useEffect(() => { document.documentElement.dataset.theme = theme; try { localStorage.setItem("gl-theme", theme); } catch {} }, [theme]);
  return [theme, () => setTheme((t) => (t === "dark" ? "light" : "dark"))];
}
