import { Sun, Moon } from "lucide-react";
import useTheme from "../hooks/useTheme";
export default function ThemeToggle() {
  const [theme, toggle] = useTheme();
  return <button className="theme-fab" onClick={toggle}>{theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}</button>;
}
