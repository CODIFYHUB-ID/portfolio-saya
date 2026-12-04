/* eslint-disable react-refresh/only-export-components -- icon registry, not a component module */
import {
  SiReact, SiNextdotjs, SiTailwindcss, SiLaravel, SiPhp, SiMysql, SiFlutter, SiDart,
  SiFirebase, SiSupabase, SiPostgresql, SiGooglemaps, SiBootstrap, SiExpress, SiNodedotjs,
  SiTypescript, SiJavascript, SiPython, SiDocker, SiRust, SiGo, SiKotlin, SiPrisma,
} from "react-icons/si";
import { Code2 } from "lucide-react";

// Tech name (as typed in the admin panel) → icon + hover colour shown on project cards.
// Add a line here to give a new technology its own icon; unknown names get a generic one.
const REGISTRY = {
  "react": [SiReact, "text-[#61DAFB]"],
  "next.js": [SiNextdotjs, "text-white"],
  "tailwind css": [SiTailwindcss, "text-[#06B6D4]"],
  "tailwind": [SiTailwindcss, "text-[#06B6D4]"],
  "laravel": [SiLaravel, "text-[#FF2D20]"],
  "php": [SiPhp, "text-[#777BB4]"],
  "mysql": [SiMysql, "text-[#4479A1]"],
  "flutter": [SiFlutter, "text-[#02569B]"],
  "dart": [SiDart, "text-[#0175C2]"],
  "firebase": [SiFirebase, "text-[#FFCA28]"],
  "supabase": [SiSupabase, "text-[#3ECF8E]"],
  "postgresql": [SiPostgresql, "text-[#4169E1]"],
  "maps api": [SiGooglemaps, "text-[#4285F4]"],
  "bootstrap": [SiBootstrap, "text-[#7952B3]"],
  "express.js": [SiExpress, "text-white"],
  "express": [SiExpress, "text-white"],
  "node.js": [SiNodedotjs, "text-[#5FA04E]"],
  "typescript": [SiTypescript, "text-[#3178C6]"],
  "javascript": [SiJavascript, "text-[#F7DF1E]"],
  "python": [SiPython, "text-[#3776AB]"],
  "docker": [SiDocker, "text-[#2496ED]"],
  "rust": [SiRust, "text-white"],
  "golang": [SiGo, "text-[#00ADD8]"],
  "go": [SiGo, "text-[#00ADD8]"],
  "kotlin": [SiKotlin, "text-[#7F52FF]"],
  "prisma": [SiPrisma, "text-white"],
};

export const KNOWN_TECH = Object.keys(REGISTRY);

export function techIcon(name) {
  const [Icon, color] = REGISTRY[String(name).trim().toLowerCase()] || [Code2, "text-white"];
  return { icon: <Icon size={18} />, color, name };
}

/** Converts a plain project (as stored in Firestore) into what the project cards render. */
export const toCard = (p) => ({ ...p, techIcons: (p.tech || []).map(techIcon) });
