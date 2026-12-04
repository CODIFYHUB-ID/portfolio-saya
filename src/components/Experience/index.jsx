import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, Calendar, Mouse, ChevronDown } from "lucide-react";

// Data pengalaman kerja — disamakan dengan CV (urutan terbaru dulu).
const experiences = [
  {
    id: "octobees",
    role: "Fullstack Developer",
    company: "Octobees",
    date: "Jul 2026 – Sekarang",
    description:
      "Menangani pengembangan end-to-end: arsitektur sistem, frontend, backend, hingga optimasi visibilitas digital klien.",
    highlights: [
      "Membangun Sistem Rekrutmen & Asesmen HR untuk Awi Coffee: psikotes online (IQ, DISC, tes teknis) dan verifikasi identitas berbasis OCR KTP.",
      "Mengembangkan company profile klien internasional TLS Logistics Singapore (tlslogistics.sg).",
      "Merancang ulang dan mengoptimasi performa motivatorindonesia.id, lengkap dengan integrasi analitik.",
      "Mengelola strategi SEO dan GEO: struktur semantik, schema markup, dan kecepatan halaman.",
    ],
    tech: ["React.js", "Next.js", "Node.js", "OCR", "SEO", "GEO"],
  },
  {
    id: "ptpn",
    role: "Fullstack Developer",
    company: "PTPN IV Regional 2 – Kebun Sei Rokan (Remote)",
    date: "Jul 2025 – Jun 2026",
    description:
      "Mengembangkan Monitoring Control System (MCS) dengan 40+ modul yang digunakan oleh 5 kebun PTPN IV Regional 2.",
    highlights: [
      "Membangun modul RKAP & Investasi, Laporan Manajemen (LM76/LM77), Laporan Mingguan, Data Karyawan, dan Distribusi Alat Pertanian.",
      "Proses manual berkurang hingga 60% dan kecepatan sistem naik hingga 30% lewat refactoring dan optimasi database.",
      "Mendampingi deployment dan pelatihan pengguna hingga tingkat adopsi lebih dari 90%.",
    ],
    tech: ["React.js", "Express.js", "Node.js", "REST API"],
  },
  {
    id: "codifyhub",
    role: "Fullstack Developer",
    company: "Codifyhub.id",
    date: "Mar 2024 – Jun 2026",
    description:
      "Menyelesaikan 50+ proyek website dan aplikasi untuk klien pemerintah, korporasi, dan UMKM bersama tim inti 4 orang.",
    highlights: [
      "Merancang arsitektur teknis, desain UI, dan strategi deployment server untuk setiap proyek klien.",
      "Menangani proyek dari analisis kebutuhan hingga serah terima.",
    ],
    tech: ["React.js", "Next.js", "Laravel", "Tailwind CSS", "Flutter"],
  },
  {
    id: "wilmar",
    role: "Programmer (Magang)",
    company: "PT Wilmar Nabati Asahan",
    date: "Jan 2026 – Mar 2026",
    description:
      "Mengembangkan OMVMS, sistem web manajemen rekrutmen karyawan dan departemen dengan 20+ menu dan 6 role pengguna.",
    highlights: [
      "Mendigitalkan kupon lembur dari kertas menjadi berbasis barcode scanner, sehingga transaksi kantin lebih efisien dan akurat.",
      "Membangun fitur perizinan digital untuk memantau keluar-masuk karyawan secara real-time oleh tim Security.",
    ],
    tech: ["PHP", "Laravel", "MySQL", "Barcode Scanner"],
  },
  {
    id: "solaria",
    role: "Frontend Web Developer (Kontrak)",
    company: "Solaria (Remote)",
    date: "Jul 2024 – Des 2025",
    description:
      "Merancang UI/UX dan mengembangkan landing page responsif untuk website company profile resmi Solaria, kini aktif di solaria.co.id.",
    highlights: [],
    tech: ["React.js", "Tailwind CSS", "UI/UX"],
  },
  {
    id: "hima",
    role: "Kepala Divisi IPTEK",
    company: "Himpunan Mahasiswa Manajemen Informatika – Polmed (Organisasi)",
    date: "Okt 2024 – Sep 2026",
    description:
      "Memimpin divisi IPTEK: menyelenggarakan Seminar Nasional \"Kolaborasi Efektif di Era Digital\" (150+ peserta dari 6 kampus) dan lomba website \"MI Techno Design\".",
    highlights: [],
    tech: ["Leadership", "Event Management"],
  },
];

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" }
  }
};

const Experience = () => {
  const scrollRef = useRef(null);
  const [hasScrolled, setHasScrolled] = useState(false);

  // Fungsi untuk mendeteksi apakah user sudah mulai scroll ke bawah
  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop } = scrollRef.current;
      if (scrollTop > 50 && !hasScrolled) {
        setHasScrolled(true);
      } else if (scrollTop <= 50 && hasScrolled) {
        setHasScrolled(false);
      }
    }
  };

  return (
    <section id="experience" className="py-24 bg-black relative border-b border-white/5 overflow-hidden">
      
      {/* Background Glow Ringan */}
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-zinc-900/40 blur-[120px] rounded-full pointer-events-none -translate-y-1/2 -z-10" />

      <div className="container mx-auto px-6 lg:px-12 max-w-4xl">
        
        {/* Header Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tighter">Experience</h2>
          <p className="text-zinc-400">Perjalanan karir dan proyek yang telah saya kerjakan.</p>
        </div>

        {/* CONTAINER SCROLL UTAMA */}
        <div className="relative w-full h-[550px]">
          
          {/* Efek Masking: Membuat bagian paling atas dan bawah terlihat memudar (menghilang) */}
          <div 
            className="absolute inset-0 z-10 pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, black 0%, transparent 5%, transparent 90%, black 100%)'
            }}
          />

          {/* Area yang bisa di-scroll */}
          <div 
            ref={scrollRef}
            onScroll={handleScroll}
            className="h-full w-full overflow-y-auto overflow-x-hidden pt-4 pb-20 pr-2 md:pr-4 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-zinc-800 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-zinc-600 transition-colors"
          >
            <div className="relative border-l border-zinc-800 ml-3 md:ml-6 pb-10">
              {experiences.map((exp) => (
                <motion.div 
                  key={exp.id}
                  variants={itemVariants}
                  initial="hidden"
                  // Viewport 'root' kita arahkan ke scrollRef agar animasinya ter-trigger oleh scroll internal
                  whileInView="visible"
                  viewport={{ root: scrollRef, once: false, amount: 0.3 }} 
                  className="mb-12 ml-8 md:ml-12 relative group"
                >
                  {/* Timeline Dot */}
                  <span className="absolute -left-[41px] md:-left-[57px] top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black border border-zinc-700 group-hover:border-white transition-colors duration-300 z-10">
                    <span className="h-2 w-2 rounded-full bg-zinc-500 group-hover:bg-white transition-colors duration-300" />
                  </span>

                  {/* Card Experience */}
                  <div className="bg-zinc-900/30 border border-white/5 backdrop-blur-sm p-6 md:p-8 rounded-2xl hover:bg-zinc-900/50 hover:border-white/10 transition-all duration-300 shadow-xl">
                    
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                      <div>
                        <h3 className="text-xl md:text-2xl font-bold text-white">{exp.role}</h3>
                        <div className="flex items-center gap-2 text-zinc-400 mt-1">
                          <Briefcase size={16} />
                          <span className="font-medium text-sm md:text-base">{exp.company}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 text-zinc-500 bg-zinc-950/50 px-3 py-1.5 rounded-full w-fit border border-white/5 whitespace-nowrap">
                        <Calendar size={14} />
                        <span className="text-xs md:text-sm font-medium">{exp.date}</span>
                      </div>
                    </div>

                    <p className="text-zinc-400 leading-relaxed text-sm md:text-base mb-4">
                      {exp.description}
                    </p>

                    {exp.highlights.length > 0 && (
                      <ul className="mb-6 space-y-2 text-sm text-zinc-400">
                        {exp.highlights.map((h) => (
                          <li key={h} className="flex gap-3">
                            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-500" />
                            <span className="leading-relaxed">{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Tech Badges */}
                    <div className="flex flex-wrap gap-2">
                      {exp.tech.map((techItem, i) => (
                        <span 
                          key={i} 
                          className="px-3 py-1 text-xs font-medium text-zinc-300 bg-zinc-800/50 border border-zinc-700 rounded-full"
                        >
                          {techItem}
                        </span>
                      ))}
                    </div>
                    
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* ICON SCROLL INDIKATOR (Bouncing di tengah bawah) */}
          <div 
            className={`absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center justify-center text-zinc-500 pointer-events-none transition-opacity duration-500 z-20 ${hasScrolled ? 'opacity-0' : 'opacity-100'}`}
          >
            <Mouse size={24} className="animate-bounce mb-1" />
            <span className="text-[10px] uppercase tracking-widest font-semibold flex items-center flex-col">
              Scroll More
              <ChevronDown size={14} className="-mt-1" />
            </span>
          </div>

        </div>

      </div>
    </section>
  );
};

export default Experience;