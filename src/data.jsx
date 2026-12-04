import React from "react";
import seedProjects from "../server/seed-projects.json";
import { toCard } from "./techIcons";
import {
  SiReact, SiNextdotjs, SiTypescript, SiJavascript, SiTailwindcss, SiNodedotjs, SiExpress,
  SiLaravel, SiPhp, SiPython, SiGo, SiRust, SiOpenjdk, SiKotlin, SiFlutter, SiDart,
  SiMysql, SiPostgresql, SiSupabase, SiFirebase, SiPrisma, SiDrizzle, SiDocker, SiKubernetes,
  SiGithubactions, SiVercel, SiCpanel, SiGit, SiGithub, SiFigma, SiVite, SiClaude, SiOpenai,
} from 'react-icons/si';

// Logo grey by default, brand colour on hover.
const logo = (Icon, title, href, color) => ({
  node: <Icon className={`text-zinc-400 transition-colors duration-300 ${color}`} />,
  title,
  href,
});

// --- 1. DATA TECH STACK ---
// Baris atas: bahasa & framework.
export const techLogos = [
  logo(SiReact, "React", "https://react.dev", "hover:text-[#61DAFB]"),
  logo(SiNextdotjs, "Next.js", "https://nextjs.org", "hover:text-white"),
  logo(SiTypescript, "TypeScript", "https://www.typescriptlang.org", "hover:text-[#3178C6]"),
  logo(SiJavascript, "JavaScript", "https://developer.mozilla.org/docs/Web/JavaScript", "hover:text-[#F7DF1E]"),
  logo(SiTailwindcss, "Tailwind CSS", "https://tailwindcss.com", "hover:text-[#06B6D4]"),
  logo(SiNodedotjs, "Node.js", "https://nodejs.org", "hover:text-[#5FA04E]"),
  logo(SiExpress, "Express.js", "https://expressjs.com", "hover:text-white"),
  logo(SiLaravel, "Laravel", "https://laravel.com", "hover:text-[#FF2D20]"),
  logo(SiPhp, "PHP", "https://www.php.net", "hover:text-[#777BB4]"),
  logo(SiPython, "Python", "https://www.python.org", "hover:text-[#3776AB]"),
  logo(SiGo, "Golang", "https://go.dev", "hover:text-[#00ADD8]"),
  logo(SiRust, "Rust", "https://www.rust-lang.org", "hover:text-[#DEA584]"),
  logo(SiOpenjdk, "Java", "https://openjdk.org", "hover:text-[#ED8B00]"),
  logo(SiKotlin, "Kotlin", "https://kotlinlang.org", "hover:text-[#7F52FF]"),
  logo(SiFlutter, "Flutter", "https://flutter.dev", "hover:text-[#02569B]"),
  logo(SiDart, "Dart", "https://dart.dev", "hover:text-[#0175C2]"),
];

// Baris bawah: database, DevOps, AI & tools.
export const toolLogos = [
  logo(SiMysql, "MySQL", "https://www.mysql.com", "hover:text-[#4479A1]"),
  logo(SiPostgresql, "PostgreSQL", "https://www.postgresql.org", "hover:text-[#4169E1]"),
  logo(SiSupabase, "Supabase", "https://supabase.com", "hover:text-[#3ECF8E]"),
  logo(SiFirebase, "Firebase", "https://firebase.google.com", "hover:text-[#FFCA28]"),
  logo(SiPrisma, "Prisma ORM", "https://www.prisma.io", "hover:text-white"),
  logo(SiDrizzle, "Drizzle ORM", "https://orm.drizzle.team", "hover:text-[#C5F74F]"),
  logo(SiDocker, "Docker", "https://www.docker.com", "hover:text-[#2496ED]"),
  logo(SiKubernetes, "Kubernetes", "https://kubernetes.io", "hover:text-[#326CE5]"),
  logo(SiGithubactions, "CI/CD (GitHub Actions)", "https://github.com/features/actions", "hover:text-[#2088FF]"),
  logo(SiVercel, "Vercel", "https://vercel.com", "hover:text-white"),
  logo(SiCpanel, "cPanel", "https://cpanel.net", "hover:text-[#FF6C2C]"),
  logo(SiGit, "Git", "https://git-scm.com", "hover:text-[#F05032]"),
  logo(SiGithub, "GitHub", "https://github.com", "hover:text-white"),
  logo(SiClaude, "Claude / Claude Code", "https://claude.com", "hover:text-[#D97757]"),
  logo(SiOpenai, "OpenAI", "https://openai.com", "hover:text-white"),
  logo(SiFigma, "Figma", "https://figma.com", "hover:text-[#F24E1E]"),
  logo(SiVite, "Vite", "https://vitejs.dev", "hover:text-[#646CFF]"),
];

// --- 2. DATA PROJECTS ---
// The live list comes from the Express API (/api/projects, managed at /admin).
// This copy is the fallback shown if the API cannot be reached.
export const projects = seedProjects.map(toCard);
