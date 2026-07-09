import React from "react";
import { 
  SiReact, SiNextdotjs, SiTypescript, SiTailwindcss, 
  SiLaravel, SiPhp, SiMysql, SiFigma, SiGithub, SiGit, SiVite,
  SiFlutter, SiDart, SiFirebase, SiSupabase, SiPostgresql, SiGooglemaps, SiBootstrap
} from 'react-icons/si';

// --- 1. DATA TECH STACK ---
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

// --- 2. DATA PROJECTS ---
export const projects = [
    {
        title: "Monitoring Control System PTPN IV",
        category: "web", // KATEGORI WEB
        description: "Pengembangan Monitoring Control System untuk PTPN IV Regional 2 Kebun Sei Rokan. Platform manajemen terintegrasi untuk digitalisasi pengawasan operasional (anggaran, pemupukan), logistik (gudang, BBM), dan SDM (HRD). Menyajikan data real-time untuk mendukung keputusan strategis.",
        image: "/images/portoflio1.png", 
        duration: "6 Months",
        techIcons: [
            { icon: <SiPhp size={18} />, color: "text-[#777BB4]", name: "PHP" },
            { icon: <SiMysql size={18} />, color: "text-[#4479A1]", name: "MySQL" },
            { icon: <SiBootstrap size={18} />, color: "text-[#7952B3]", name: "Bootstrap" }
        ],
        link: "https://ptpn4-regional3.my.id/",
        github: "#"
    },
    {
        title: "Solaria Resto Company Profile",
        category: "web", // KATEGORI WEB
        description: "Website resmi Solaria (solaria.co.id) sebagai representasi digital utama. Fitur mencakup katalog menu interaktif, promo terkini, dan Store Locator berbasis peta. Dibangun dengan antarmuka responsif untuk memperkuat branding dan aksesibilitas pelanggan.",
        image: "/images/portfolio2.png",
        duration: "4 Months",
        techIcons: [
            { icon: <SiReact size={18} />, color: "text-[#61DAFB]", name: "React" },
            { icon: <SiTailwindcss size={18} />, color: "text-[#06B6D4]", name: "Tailwind" },
            { icon: <SiGooglemaps size={18} />, color: "text-[#4285F4]", name: "Maps API" }
        ],
        link: "https://www.solariaresto.co.id/",
        github: "#"
    },
    {
        title: "Wesco Pertamina Logistics",
        category: "web", // KATEGORI APP (Berdasarkan Tech Stack Flutter)
        description: "Sistem solusi digital untuk manajemen distribusi bahan bakar. Mengelola Transportir, Tangky Delivery, Destinasi, hingga fitur teknis Salib Ukur dan Bon. Mengotomatisasi alur kerja administrasi dan mempercepat cetak report operasional.",
        image: "/images/portfolio3.png",
        duration: "5 Months",
        techIcons: [
            { icon: <SiFlutter size={18} />, color: "text-[#02569B]", name: "Flutter" },
            { icon: <SiDart size={18} />, color: "text-[#0175C2]", name: "Dart" },
            { icon: <SiFirebase size={18} />, color: "text-[#FFCA28]", name: "Firebase" },
        ],
        link: "#",
        github: "#"
    },
    {
        title: "Sidijah - Ijazah Digital",
        category: "web", // KATEGORI WEB
        description: "Sistem Ijazah Digital (SIDIJAH) untuk manajemen penerbitan dan validasi ijazah elektronik. Dilengkapi dashboard statistik real-time, mapping data sekolah per kecamatan, dan fitur verifikasi keamanan dokumen.",
        image: "/images/portfolio4.png",
        duration: "2 Months",
        techIcons: [
            { icon: <SiLaravel size={18} />, color: "text-[#FF2D20]", name: "Laravel" },
            { icon: <SiMysql size={18} />, color: "text-[#4479A1]", name: "MySQL" },
            { icon: <SiTailwindcss size={18} />, color: "text-[#06B6D4]", name: "Tailwind" },
        ],
        link: "#",
        github: "#"
    },
    {
        title: "Aplikasi Zuhri Kost",
        category: "app", // KATEGORI WEB
        description: "Pengembangan Aplikasi Kos-Kosan Zuhri, sebuah platform manajemen properti end-to-end yang dirancang untuk mendigitalisasi dan mengotomatisasi proses penyewaan kamar. Aplikasi ini memberikan pengalaman seamless bagi calon penghuni dengan fitur pemesanan kamar interaktif yang terintegrasi penuh dengan payment gateway Xendit untuk verifikasi pembayaran secara real-time dan aman. Selain itu, sistem ini mengakomodasi siklus hidup penyewaan secara lengkap, termasuk fitur kemudahan perpanjangan masa sewa kamar secara mandiri oleh penghuni, manajemen tagihan otomatis, serta dasbor pengelola untuk memantau ketersediaan kamar dan laporan finansial.",
        image: "/images/portfollio5.png",
        duration: "1 Months",
        techIcons: [
            { icon: <SiFlutter size={18} />, color: "text-[#02569B]", name: "Flutter" },
            { icon: <SiFirebase size={18} />, color: "text-[#FFCA28]", name: "Firebase" },
        ],
        link: "#",
        github: "#"
    },
    {
        title: "Aplikasi Tabungan SD Negeri 2 Siejumpa",
        category: "app", // KATEGORI WEB
        description: "Pengembangan Aplikasi Tabungan SD Negeri 2 Siejumpa, sebuah platform manajemen tabungan siswa berbasis Flutter dan Firebase. Aplikasi ini memungkinkan siswa untuk mengelola tabungan mereka secara mandiri, melihat riwayat transaksi, dan memantau saldo tabungan secara real-time.",
        image: "/images/portfolio6.png",
        duration: "1 Months",
        techIcons: [
            { icon: <SiFlutter size={18} />, color: "text-[#02569B]", name: "Flutter" },
            { icon: <SiFirebase size={18} />, color: "text-[#FFCA28]", name: "Firebase" },
        ],
        link: "#",
        github: "#"
    },
    {
        title: "Aplikasi Manajemen Gym",
        category: "app", // KATEGORI WEB
        description: "Pengembangan Aplikasi Manajemen Gym, sebuah platform manajemen keanggotaan dan pelatihan gym berbasis Flutter dan Firebase. Aplikasi ini memungkinkan pengguna untuk mendaftar keanggotaan, mengelola jadwal pelatihan, dan memantau progres kebugaran secara real-time.",
        image: "/images/portfolio7.png",
        duration: "1 Months",
        techIcons: [
            { icon: <SiFlutter size={18} />, color: "text-[#02569B]", name: "Flutter" },
            { icon: <SiFirebase size={18} />, color: "text-[#FFCA28]", name: "Firebase" },
        ],
        link: "#",
        github: "#"
    },
    {
        title: "Zadd Apps Delivery",
        category: "app", // KATEGORI WEB
        description: "Pengembangan Aplikasi zadd Apps Delivery, sebuah platform pemesanan dan pengiriman makanan seperti goofood berbasis Flutter, Next js, Laravel . Aplikasi ini memungkinkan pengguna untuk memesan barang, melacak status pengiriman, dan memantau riwayat pesanan secara real-time.",
        image: "/images/portfolio8.png",
        duration: "1 Months",
        techIcons: [
            { icon: <SiFlutter size={18} />, color: "text-[#02569B]", name: "Flutter" },
            { icon: <SiNextdotjs size={18} />, color: "text-[#FFCA28]", name: "Next.js" },
            { icon: <SiLaravel size={18} />, color: "text-[#FF2D20]", name: "Laravel" },
            { icon: <SiTailwindcss size={18} />, color: "text-[#FF2D20]", name: "Laravel" },

        ],
        link: "#",
        github: "#"
    },
    {
        title: "Company Profile SIT Khairul Imam",
        category: "app", // KATEGORI WEB
        description: "Pengembangan Company Profile SIT Khairul Imam, sebuah platform digital untuk menampilkan informasi dan prestasi sekolah berbasis Laravel, Next js, Tailwind css. Aplikasi ini memungkinkan pengguna untuk mengakses profil sekolah, melihat berita terbaru, dan memantau kegiatan sekolah secara real-time.",
        image: "/images/portfolio9.png",
        duration: "1 Months",
        techIcons: [
            { icon: <SiLaravel size={18} />, color: "text-[#02569B]", name: "Laravel" },
            { icon: <SiMysql size={18} />, color: "text-[#FFCA28]", name: "MySQL" },
            { icon: <SiTailwindcss size={18} />, color: "text-[#FF2D20]", name: "Tailwind CSS" },

        ],
        link: "https://sit-khairulimam.sch.id/",
        github: "#"
    },
];