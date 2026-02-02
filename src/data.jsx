import React from "react";
import { 
  SiReact, SiNextdotjs, SiTypescript, SiTailwindcss, 
  SiLaravel, SiPhp, SiMysql, SiFigma, SiGithub, SiGit, SiVite,
  SiFlutter, SiFirebase, SiDart, SiSupabase, SiPostgresql, SiGooglemaps
} from 'react-icons/si';

// --- 1. DATA TECH STACK (Untuk LogoLoop) ---
export const techLogos = [
  { node: <SiReact className="text-zinc-400 transition-colors duration-300 hover:text-[#61DAFB]" />, title: "React", href: "https://react.dev" },
  { node: <SiNextdotjs className="text-zinc-400 transition-colors duration-300 hover:text-white" />, title: "Next.js", href: "https://nextjs.org" },
  { node: <SiTypescript className="text-zinc-400 transition-colors duration-300 hover:text-[#3178C6]" />, title: "TypeScript", href: "https://www.typescriptlang.org" },
  { node: <SiTailwindcss className="text-zinc-400 transition-colors duration-300 hover:text-[#06B6D4]" />, title: "Tailwind CSS", href: "https://tailwindcss.com" },
  { node: <SiLaravel className="text-zinc-400 transition-colors duration-300 hover:text-[#FF2D20]" />, title: "Laravel", href: "https://laravel.com" },
  { node: <SiPhp className="text-zinc-400 transition-colors duration-300 hover:text-[#777BB4]" />, title: "PHP", href: "https://www.php.net" },
  { node: <SiMysql className="text-zinc-400 transition-colors duration-300 hover:text-[#4479A1]" />, title: "MySQL", href: "https://www.mysql.com" },
  { node: <SiVite className="text-zinc-400 transition-colors duration-300 hover:text-[#646CFF]" />, title: "Vite", href: "https://vitejs.dev" },
  { node: <SiGithub className="text-zinc-400 transition-colors duration-300 hover:text-white" />, title: "GitHub", href: "https://github.com" },
  { node: <SiFigma className="text-zinc-400 transition-colors duration-300 hover:text-[#F24E1E]" />, title: "Figma", href: "https://figma.com" },
  { node: <SiGit className="text-zinc-400 transition-colors duration-300 hover:text-[#F05032]" />, title: "Git", href: "https://git-scm.com" },
];

// --- 2. DATA PROJECTS (Untuk SpotlightCard) ---
export const projects = [
    {
        title: "E-Commerce Platform",
        description: "A full-featured online store built with React and Laravel. Features include secure checkout, admin dashboard, and payment gateway integration.",
        image: "https://images.unsplash.com/photo-1557821552-17105176677c?q=80&w=1632&auto=format&fit=crop", 
        techIcons: [
            { icon: <SiReact size={18} />, color: "hover:text-[#61DAFB]", name: "React" },
            { icon: <SiLaravel size={18} />, color: "hover:text-[#FF2D20]", name: "Laravel" },
            { icon: <SiMysql size={18} />, color: "hover:text-[#4479A1]", name: "MySQL" },
            { icon: <SiTailwindcss size={18} />, color: "hover:text-[#06B6D4]", name: "Tailwind" }
        ],
        link: "#",
        github: "#"
    },
    {
        title: "SaaS Analytics Dashboard",
        description: "Analytics dashboard for business management. Provides real-time data visualization, user management, and automated reporting systems.",
        image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1470&auto=format&fit=crop",
        techIcons: [
            { icon: <SiNextdotjs size={18} />, color: "hover:text-white", name: "Next.js" },
            { icon: <SiTypescript size={18} />, color: "hover:text-[#3178C6]", name: "TypeScript" },
            { icon: <SiSupabase size={18} />, color: "hover:text-[#3ECF8E]", name: "Supabase" },
            { icon: <SiPostgresql size={18} />, color: "hover:text-[#336791]", name: "PostgreSQL" }
        ],
        link: "#",
        github: "#"
    },
    {
        title: "Mobile Attendance App",
        description: "Cross-platform mobile application for employee attendance tracking using geolocation and biometric verification.",
        image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=1470&auto=format&fit=crop",
        techIcons: [
            { icon: <SiFlutter size={18} />, color: "hover:text-[#02569B]", name: "Flutter" },
            { icon: <SiDart size={18} />, color: "hover:text-[#0175C2]", name: "Dart" },
            { icon: <SiFirebase size={18} />, color: "hover:text-[#FFCA28]", name: "Firebase" },
            { icon: <SiGooglemaps size={18} />, color: "hover:text-[#4285F4]", name: "G-Maps" }
        ],
        link: "#",
        github: "#"
    }
];