import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, Calendar, Mouse, ChevronDown } from "lucide-react";

// Data Pengalaman Kerja (Sudah ditambahkan PTPN IV)
const experiences = [
  {
    id: 1,
    role: "Programmer Intern",
    company: "PT. Multimas Nabati Asahan (Wilmar Group)",
    date: "Jan 2026 - Mar 2026",
    description: "Menganalisis dan mengembangkan fitur untuk 'Wilmar Super App' serta merancang Overtime Meal Voucher Management System (OMVMS).",
    tech: ["PHP", "Laravel", "MySQL", "System Analysis"]
  },
  {
    id: 2,
    role: "Founder & Fullstack Developer",
    company: "CodifyHub.id",
    date: "2024 - Present",
    description: "Mendirikan dan memimpin agensi web development dengan tim 4 orang. Telah berhasil menyelesaikan lebih dari 200 proyek klien dengan performa tinggi.",
    tech: ["React.js", "Next.js", "Tailwind CSS", "Node.js"]
  },
  {
    id: 3,
    role: "Head of IPTEK Division",
    company: "HMPS MI POLMED",
    date: "2024 - 2025",
    description: "Memimpin divisi Ilmu Pengetahuan dan Teknologi, mengelola anggota tim, serta menyelenggarakan berbagai program kerja dan pelatihan teknologi.",
    tech: ["Leadership", "Event Management", "Team Building"]
  },
  {
    id: 4,
    role: "Fullstack Developer Contract",
    company: "PTPN IV Regional 2 Kebun Sei Rokan",
    date: "2025",
    description: "Merancang dan membangun sistem internal monitoring controller system untuk kebutuhan efisiensi operasional perkebunan.",
    tech: ["PHP", "Web Development", "Database System"]
  }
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

                    <p className="text-zinc-400 leading-relaxed text-sm md:text-base mb-6 text-justify">
                      {exp.description}
                    </p>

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