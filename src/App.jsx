import React, { useEffect } from "react";
import { Download, ArrowRight, Github, Linkedin, ExternalLink } from "lucide-react"; 
import Lenis from 'lenis'; // Import Lenis
// --- COMPONENTS ---
import Navbar from "./Navbar"; 
import DotGrid from "./components/DotGrid/index"; 
import ProfileCard from "./components/ProfileCard/index"; 
import TextType from "./components/TextType/index"; 
import ScrollVelocity from "./components/ScrollVelocity/index"; 
import SplitText from "./components/SplitText/index"; 
import Lanyard from "./components/Lanyard/index"; 
import LogoLoop from "./components/LogoLoop/index"; 
import SpotlightCard from "./components/SpotlightCard/index"; 
import Contact from "./components/Contact/index"; 
import Footer from "./components/Footer/index"; // IMPORT BARU
import fotoRendy from "@/assets/foto.png";

// --- IMPORT DATA DARI DATA.JS ---
import { techLogos, projects } from "./data"; 

function App() {
  useEffect(() => {
    // Inisialisasi Lenis (Smooth Scroll)
    const lenis = new Lenis({
      duration: 1.2, // Durasi scroll (makin besar makin smooth/lambat)
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Easing function custom
      direction: 'vertical', 
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false, // Matikan di touch device agar performa HP tetap ringan
      touchMultiplier: 2,
    });

    // Jalankan loop animasi frame-by-frame
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);
  return (
    <div className="relative w-full bg-black text-white selection:bg-gray-500/30 font-poppins overflow-x-hidden scroll-smooth">
      
      {/* 1. Navbar Fixed */}
      <Navbar />

      {/* 2. HERO SECTION */}
      <section 
        id="hero" 
        className="relative min-h-screen w-full flex items-center justify-center border-b border-white/5 pt-20 md:pt-0"
      >
        <div className="absolute inset-0 z-0 w-full h-full">
          <DotGrid
            dotSize={2}
            gap={24}
            baseColor="#1a1a1a"
            activeColor="#ffffff"
            proximity={100}
            shockRadius={200}
          />
        </div>

        {/* Gradient Orbs */}
        <div className="absolute top-[-10%] right-0 w-[600px] h-[600px] bg-gradient-to-b from-white/10 to-transparent blur-[120px] rounded-full pointer-events-none opacity-50" />
        <div className="absolute bottom-0 left-[-10%] w-[500px] h-[500px] bg-zinc-800/20 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative z-10 container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center md:pl-40">
          
          <div className="text-left space-y-6 order-2 lg:order-1 pointer-events-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-700 w-fit backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gray-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              <span className="text-[10px] uppercase tracking-widest text-gray-300 font-semibold">Available for Work</span>
            </div>

            <div className="space-y-1">
              <h2 className="text-lg md:text-xl text-gray-400 font-medium tracking-wide">
                Hello, I'm
              </h2>
              <div className="text-4xl md:text-5xl font-bold leading-tight drop-shadow-lg min-h-[3.5rem] flex items-center">
                <TextType
                  as="h1"
                  text={["Rendy Krisna", "Fullstack Developer"]} 
                  typingSpeed={80}
                  deletingSpeed={50}
                  pauseDuration={2500}
                  loop={true}
                  textColors={['#ffffff', '#9ca3af']} 
                  cursorCharacter="|"
                  cursorClassName="text-gray-500 ml-1 font-light"
                />
              </div>
              <p className="text-xl text-gray-400 font-light pt-2">
                Fullstack Developer
              </p>
            </div>

            <p className="text-zinc-500 text-sm md:text-base max-w-md leading-relaxed">
              Menciptakan solusi digital yang presisi, minimalis, dan berkinerja tinggi. Spesialis dalam pengembangan web modern dengan sentuhan estetika.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a 
                href="#" 
                className="group flex items-center gap-2 px-6 py-2.5 bg-white text-black text-sm font-bold rounded-full hover:bg-gray-200 transition-all active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
              >
                <Download size={16} />
                Download CV
              </a>
              <a 
                href="#projects" 
                className="group flex items-center gap-2 px-6 py-2.5 bg-transparent border border-zinc-700 text-white text-sm font-medium rounded-full hover:bg-zinc-900 hover:border-white transition-all active:scale-95"
              >
                Projects
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </a>
            </div>

            <div className="flex gap-4 pt-4 text-zinc-600">
                <Github size={20} className="hover:text-white cursor-pointer transition-colors"/>
                <Linkedin size={20} className="hover:text-white cursor-pointer transition-colors"/>
            </div>
          </div>

          <div className="flex justify-center lg:justify-start order-1 lg:order-2 pointer-events-auto pl-0 md:pl-20">
             <div className="transform scale-90 md:scale-100 transition-transform">
                <ProfileCard 
                  name="M. Rendy Krisna"
                  title="Fullstack Developer"
                  handle="@rendykrisna"
                  status="Online"
                  contactText="Hire Me"
                  avatarUrl={fotoRendy}
                  showUserInfo={true}
                  enableTilt={true}
                  enableMobileTilt={false}
                  showIcon={true}
                  showBehindGlow={true}
                  behindGlowColor="rgba(255, 255, 255, 0.15)" 
                  customInnerGradient="linear-gradient(135deg, #0f0f0f 0%, #27272a 100%)"
                  onContactClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                />
             </div>
          </div>
        </div>
      </section>

      {/* 3. SCROLL VELOCITY */}
      <ScrollVelocity 
        texts={["FULLSTACK DEVELOPER", "REACT JS", "LARAVEL", "UI/UX"]} 
        velocity={1} 
        className="py-12"
      />

      {/* 4. ABOUT SECTION */}
      <section 
        id="about" 
        className="min-h-screen flex items-center justify-center bg-zinc-950 py-24 border-b border-white/5 relative overflow-hidden md:pl-20"
      >
        {/* Background Accent (Optional) */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            
            {/* KIRI: Teks Deskripsi */}
            <div className="space-y-6 order-2 lg:order-1">
                <div className="space-y-3">
                    <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tighter">About Me</h2>
                    <div className="w-24 h-1.5 bg-gradient-to-r from-zinc-700 to-transparent rounded-full"></div>
                </div>

                <div className="text-zinc-400 leading-relaxed text-lg md:text-xl text-justify min-h-[200px]">
                    <SplitText
                        text="I’m Muhammad Rendy Krisna, a full-stack developer passionate about building modern, high-performance applications with an intuitive user experience. I enjoy working with the latest technologies like Artificial Intelligence, Machine Learning, and cloud-based development, blending creativity with precision to deliver impactful solutions. With over three years of experience and more than 20 completed projects, I’m committed to helping users and businesses grow in the digital era through functional, aesthetic, and scalable digital products."
                        className="inline-block"
                        delay={15} 
                    />
                </div>

                {/* Stats Counter */}
                <div className="grid grid-cols-3 gap-6 pt-10 border-t border-white/10">
                    <div className="text-center lg:text-left">
                        <h3 className="text-3xl md:text-4xl font-bold text-white">3+</h3>
                        <p className="text-xs text-zinc-500 uppercase tracking-wider mt-1">Years Exp</p>
                    </div>
                    <div className="text-center lg:text-left">
                        <h3 className="text-3xl md:text-4xl font-bold text-white">20+</h3>
                        <p className="text-xs text-zinc-500 uppercase tracking-wider mt-1">Projects</p>
                    </div>
                    <div className="text-center lg:text-left">
                        <h3 className="text-3xl md:text-4xl font-bold text-white">10+</h3>
                        <p className="text-xs text-zinc-500 uppercase tracking-wider mt-1">Clients</p>
                    </div>
                </div>
            </div>

            {/* KANAN: Lanyard Interactive */}
            <div className="order-1 lg:order-4 w-full flex justify-center lg:justify-end ">
                <div className="relative w-full max-w-[600px] h-[600px] bg-zinc-900/40 rounded-3xl border border-white/5 overflow-hidden shadow-2xl backdrop-blur-sm">
                    {/* Gradient Background untuk Lanyard Box */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent z-0 pointer-events-none"></div>
                    
                    {/* Area Render Lanyard */}
                    <div className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing">
                        <Lanyard 
                            position={[0, 0, 18]} 
                            gravity={[0, -40, 0]} 
                        /> 
                    </div>
                </div>
            </div>

        </div>
      </section>

      {/* 5. TECH STACK SECTION (LOGO LOOP) */}
      <section id="tools" className="py-24 flex flex-col items-center justify-center border-b border-white/5 bg-black overflow-hidden">
        <div className="container mx-auto px-6 mb-12 text-center">
             <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tighter">Tech Stack</h2>
             <p className="text-zinc-400 max-w-xl mx-auto">Technologies and tools I use to craft high-performance digital solutions.</p>
        </div>
        
        <div className="w-full relative">
            {/* Loop 1 */}
            <LogoLoop
                logos={techLogos}
                speed={60}
                direction="left"
                logoHeight={50}
                gap={80}
                hoverSpeed={0}
                scaleOnHover={true}
                fadeOut={true}
                fadeOutColor="#000000"
                ariaLabel="Technology partners"
            />
            
            {/* Loop 2 (Reverse) */}
            <div className="mt-10">
                <LogoLoop
                    logos={[...techLogos].reverse()} 
                    speed={60}
                    direction="right"
                    logoHeight={50}
                    gap={80}
                    hoverSpeed={0}
                    scaleOnHover={true}
                    fadeOut={true}
                    fadeOutColor="#000000"
                    ariaLabel="Technology partners reverse"
                />
            </div>
        </div>
      </section>

      {/* 6. PROJECTS SECTION (DENGAN GAMBAR & ICON) */}
      <section id="projects" className="min-h-screen py-24 bg-zinc-950 border-b border-white/5 relative">
        <div className="container mx-auto px-6">
            
            <div className="mb-16 md:pl-12">
                 <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tighter">Selected Projects</h2>
                 <div className="w-24 h-1.5 bg-gradient-to-r from-zinc-700 to-transparent rounded-full mt-3"></div>
            </div>

            {/* Grid Layout untuk Project Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-0 md:px-12">
                {projects.map((project, index) => (
                    <SpotlightCard 
                        key={index} 
                        className="h-full flex flex-col group cursor-default p-0 overflow-hidden border-zinc-800 bg-zinc-900/50" 
                        spotlightColor="rgba(255, 255, 255, 0.1)"
                    >
                        {/* 1. PROJECT IMAGE (Cover) */}
                        <div className="relative w-full h-48 overflow-hidden">
                            <img 
                                src={project.image} 
                                alt={project.title} 
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            />
                            {/* Overlay Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent opacity-80" />
                        </div>

                        {/* 2. PROJECT CONTENT */}
                        <div className="flex-1 relative z-10 flex flex-col p-6 -mt-4">
                            
                            <h3 className="text-xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors">
                                {project.title}
                            </h3>
                            
                            <p className="text-zinc-400 text-sm leading-relaxed mb-6 flex-grow line-clamp-3">
                                {project.description}
                            </p>
                            
                            {/* 3. TECH STACK ICONS (Dari Data.js) */}
                            <div className="flex flex-wrap items-center gap-3 mb-6 pt-4 border-t border-white/5">
                                {project.techIcons.map((tech, i) => (
                                    <div key={i} className="group/icon relative">
                                        <div className={`text-zinc-500 transition-colors duration-300 ${tech.color}`}>
                                            {tech.icon}
                                        </div>
                                        {/* Simple Tooltip (Optional) */}
                                        <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-black text-[10px] text-white rounded opacity-0 group-hover/icon:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-white/10">
                                            {tech.name}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {/* 4. LINKS FOOTER */}
                            <div className="flex items-center gap-4 mt-auto">
                                <a href={project.github} className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors bg-white/5 px-3 py-1.5 rounded-full hover:bg-white/10 border border-white/5">
                                    <Github size={14} />
                                    <span>Code</span>
                                </a>
                                <a href={project.link} className="flex items-center gap-2 text-sm text-zinc-400 hover:text-blue-400 transition-colors bg-white/5 px-3 py-1.5 rounded-full hover:bg-white/10 border border-white/5">
                                    <ExternalLink size={14} />
                                    <span>Live</span>
                                </a>
                            </div>

                        </div>
                    </SpotlightCard>
                ))}
            </div>
        </div>
      </section>

      {/* 7. CONTACT SECTION */}
     <section id="contact" className="min-h-screen flex items-center justify-center border-t border-white/5 bg-black relative overflow-hidden  md:pl-20">
          {/* Background Ambient Glow (Opsional) */}
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none" />
          
          {/* Panggil Komponen Contact Baru */}
          <Contact />
       </section>

       <Footer />

    </div>
  );
}

export default App;