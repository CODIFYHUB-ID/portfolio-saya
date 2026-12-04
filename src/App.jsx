import React, { lazy, Suspense, useEffect, useState } from "react";
import { Download, ArrowRight, Github, Linkedin, ExternalLink, Clock, Eye } from "lucide-react";
import Lenis from 'lenis';

// --- COMPONENTS ---
import Navbar from "./Navbar";
import DotGrid from "./components/DotGrid/index";
import ProfileCard from "./components/ProfileCard/index";
import TextType from "./components/TextType/index";
import Footer from "./components/Footer/index";
import fotoRendy from "@/assets/foto.webp";
import LazyMount from "./components/LazyMount";

// Heavy sections: three.js + physics (Lanyard) and Firebase (Contact) load only when scrolled near.
const Lanyard = lazy(() => import("./components/Lanyard/index"));
const Contact = lazy(() => import("./components/Contact/index"));

// --- IMPORT DATA ---
import { techLogos, toolLogos, projects as fallbackProjects } from "./data";
import { toCard } from "./techIcons";
import { trackEvent, trackPageView } from "./track";
import CvModal, { openCvModal } from "./components/CvModal";
import { linkProps, navigate, projectPath, usePath } from "./router";

const ProjectDetail = lazy(() => import("./components/ProjectDetail"));
// Below-the-fold sections load their code (framer-motion, GSAP SplitText, logo loop) only when scrolled near.
const ScrollVelocity = lazy(() => import("./components/ScrollVelocity/index"));
const SplitText = lazy(() => import("./components/SplitText/index"));
const LogoLoop = lazy(() => import("./components/LogoLoop/index"));
const Experience = lazy(() => import("./components/Experience/index"));

const ABOUT_TEXT =
  "I’m Muhammad Rendy Krisna, a full-stack developer passionate about building modern, high-performance applications with an intuitive user experience. I enjoy working with the latest technologies like Artificial Intelligence, Machine Learning, and cloud-based development, blending creativity with precision to deliver impactful solutions. With over three years of experience and more than 30 completed projects, I’m committed to helping users and businesses grow in the digital era through functional, aesthetic, and scalable digital products.";

/** Pauses CSS animations (carousel, logo loop, pings) inside sections that are off screen. */
function usePauseOffscreenAnimations(enabled) {
  useEffect(() => {
    if (!enabled || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) =>
      entries.forEach((e) => e.target.toggleAttribute("data-offscreen", !e.isIntersecting))
    );
    document.querySelectorAll("[data-pause-offscreen]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [enabled]);
}

function App() {
  const path = usePath();
  usePauseOffscreenAnimations(!path.startsWith("/project/"));
  const detailSlug = path.startsWith("/project/") ? decodeURIComponent(path.slice("/project/".length)).replace(/\/$/, "") : null;

  // Coming back from a detail page to "/#section": scroll to that section once the home page is rendered.
  useEffect(() => {
    if (detailSlug || !location.hash) return;
    const t = setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ block: "start" }), 50);
    return () => clearTimeout(t);
  }, [detailSlug]);

  // Projects managed from /admin via the Express API; falls back to the bundled list.
  const [projects, setProjects] = useState(fallbackProjects);
  useEffect(() => {
    trackPageView();
  }, []);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/projects", { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((list) => Array.isArray(list) && list.length && setProjects(list.map(toCard)))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);
  
  // --- STATE BARU UNTUK FILTER KATEGORI ---
  const [activeCategory, setActiveCategory] = useState('all'); 

  // Logic Filter
  const filteredProjects = activeCategory === 'all' 
    ? projects 
    : projects.filter(project => project.category === activeCategory);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, []);

  if (detailSlug) {
    return (
      <div className="relative w-full min-h-screen bg-black text-white selection:bg-gray-500/30 font-poppins overflow-x-hidden">
        <Navbar />
        <Suspense fallback={<div className="min-h-screen" />}>
          <ProjectDetail slug={detailSlug} projects={projects} />
        </Suspense>
        <Footer />
        <CvModal />
      </div>
    );
  }

  return (
    <div className="relative w-full bg-black text-white selection:bg-gray-500/30 font-poppins overflow-x-hidden">

      {/* --- INJECT CSS UNTUK ANIMASI SCROLL INFINITE --- */}
      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll {
          animation: scroll 40s linear infinite;
        }
        .group:hover .animate-scroll {
          animation-play-state: paused; /* Pause saat hover */
        }
      `}</style>

      {/* 1. Navbar Fixed */}
      <Navbar />

      {/* 2. HERO SECTION */}
      <section id="hero" data-pause-offscreen className="relative min-h-[100dvh] w-full flex items-center justify-center border-b border-white/5 overflow-hidden pt-28 pb-24 lg:pt-24 lg:pb-16">
        <div className="absolute inset-0 z-0 w-full h-full">
          <DotGrid dotSize={2} gap={24} baseColor="#1a1a1a" activeColor="#ffffff" proximity={100} shockRadius={200} />
        </div>
        <div className="absolute top-[-10%] right-0 w-[600px] h-[600px] bg-gradient-to-b from-white/10 to-transparent blur-[120px] rounded-full pointer-events-none opacity-50" />
        <div className="absolute bottom-0 left-[-10%] w-[500px] h-[500px] bg-zinc-800/20 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative z-10 container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center md:pl-40">
          <div className="text-left space-y-6 order-2 lg:order-1 pointer-events-auto flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-700 w-fit backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gray-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              <span className="text-[10px] uppercase tracking-widest text-gray-300 font-semibold">Available for Work</span>
            </div>

            <div className="space-y-1">
              <h2 className="text-lg md:text-xl text-gray-400 font-medium tracking-wide">Hello, I'm</h2>
              <div className="text-4xl md:text-5xl font-bold leading-tight drop-shadow-lg min-h-[3.5rem] flex items-center">
                <TextType as="h1" text={["Rendy Krisna", "Fullstack Developer"]} typingSpeed={80} deletingSpeed={50} pauseDuration={2500} loop={true} textColors={['#ffffff', '#9ca3af']} cursorCharacter="|" cursorClassName="text-gray-500 ml-1 font-light" />
              </div>
              <p className="text-xl text-gray-400 font-light pt-2">Fullstack Developer</p>
            </div>

            <p className="text-zinc-500 text-sm md:text-base max-w-md leading-relaxed">
              Menciptakan solusi digital yang presisi, minimalis, dan berkinerja tinggi. Spesialis dalam pengembangan web modern dengan sentuhan estetika.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button type="button" onClick={openCvModal} className="group flex items-center gap-2 px-6 py-2.5 bg-white text-black text-sm font-bold rounded-full hover:bg-gray-200 transition-all active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                <Download size={16} /> Download CV
              </button>
              <a href="#projects" className="group flex items-center gap-2 px-6 py-2.5 bg-transparent border border-zinc-700 text-white text-sm font-medium rounded-full hover:bg-zinc-900 hover:border-white transition-all active:scale-95">
                Projects <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </a>
            </div>

            <div className="flex gap-4 pt-4 text-zinc-600">
              <Github size={20} className="hover:text-white cursor-pointer transition-colors" />
              <Linkedin size={20} className="hover:text-white cursor-pointer transition-colors" />
            </div>
          </div>

          <div className="flex justify-center lg:justify-start order-1 lg:order-2 pointer-events-auto pl-0 md:pl-20 items-center">
            <div className="transform scale-90 md:scale-100 transition-transform">
              <ProfileCard name="M. Rendy Krisna" title="Fullstack Developer" handle="@rendykrisna" status="Online" contactText="Hire Me" avatarUrl={fotoRendy} showUserInfo={true} enableTilt={true} enableMobileTilt={false} showIcon={true} showBehindGlow={true} behindGlowColor="rgba(255, 255, 255, 0.15)" customInnerGradient="linear-gradient(135deg, #0f0f0f 0%, #27272a 100%)" onContactClick={() => { trackEvent("hire_me"); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }); }} />
            </div>
          </div>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-zinc-600">
           <span className="text-xs tracking-widest uppercase opacity-50">Scroll</span>
        </div>
      </section>

      {/* 3. SCROLL VELOCITY */}
      <LazyMount fallback={<div className="h-[160px]" />} rootMargin="200px">
        <ScrollVelocity texts={["FULLSTACK DEVELOPER", "FRONTEND DEVELOPER", "BACKEND DEVELOPER", "FLUTTER DEVELOPER"]} velocity={1} className="py-12" />
      </LazyMount>

      {/* 4. ABOUT SECTION */}
      <section id="about" className="cv-auto min-h-screen flex items-center justify-center bg-zinc-950 py-24 border-b border-white/5 relative overflow-hidden md:pl-20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="container mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="space-y-6 order-2 lg:order-1">
            <div className="space-y-3">
              <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tighter">About Me</h2>
              <div className="w-24 h-1.5 bg-gradient-to-r from-zinc-700 to-transparent rounded-full"></div>
            </div>

            <div className="text-zinc-400 leading-relaxed text-lg md:text-xl text-justify min-h-[200px]">
              <LazyMount fallback={<p className="inline-block">{ABOUT_TEXT}</p>}>
                <SplitText text={ABOUT_TEXT} className="inline-block" delay={15} />
              </LazyMount>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-10 border-t border-white/10">
              <div className="text-center lg:text-left">
                <h3 className="text-3xl md:text-4xl font-bold text-white">3+</h3>
                <p className="text-xs text-zinc-500 uppercase tracking-wider mt-1">Years Exp</p>
              </div>
              <div className="text-center lg:text-left">
                <h3 className="text-3xl md:text-4xl font-bold text-white">30+</h3>
                <p className="text-xs text-zinc-500 uppercase tracking-wider mt-1">Projects</p>
              </div>
              <div className="text-center lg:text-left">
                <h3 className="text-3xl md:text-4xl font-bold text-white">20+</h3>
                <p className="text-xs text-zinc-500 uppercase tracking-wider mt-1">Clients</p>
              </div>
            </div>
          </div>

          

          <div className="order-1 lg:order-4 w-full flex justify-center lg:justify-end ">
            <div className="relative w-full max-w-[600px] h-[600px] bg-zinc-900/40 rounded-3xl border border-white/5 overflow-hidden shadow-2xl backdrop-blur-sm">
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent z-0 pointer-events-none"></div>
              <div className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing">
                <LazyMount className="w-full h-full" rootMargin="0px">
                  <Lanyard position={[0, 0, 15]} gravity={[0, -40, 0]} fov={20} />
                </LazyMount>
              </div>
            </div>
          </div>
        </div>
      </section>

      <LazyMount fallback={<div className="h-[760px]" />}>
        <Experience />
      </LazyMount>


      {/* ================= TECH STACK (LOGO LOOP) ================= */}
      <section 
        id="tools" 
        data-pause-offscreen
        className="cv-auto py-32 flex flex-col items-center justify-center border-b border-white/5 bg-black overflow-hidden relative"
      >
        {/* Efek Cahaya (Glow) di belakang logo agar lebih elegan */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-zinc-800/30 blur-[150px] rounded-full pointer-events-none z-0" />

        <div className="container mx-auto px-6 mb-20 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tighter">
            Tech Stack
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto text-lg">
            Technologies and tools I use to craft high-performance digital solutions.
          </p>
        </div>
        
        {/* Container Logo dengan jarak vertikal yang pas */}
        <LazyMount className="w-full relative z-10" fallback={<div className="h-[220px]" />}>
        <div className="w-full flex flex-col gap-14">
          
          {/* BARIS ATAS (Ke Kiri) */}
          <LogoLoop 
            logos={techLogos} 
            speed={60} 
            direction="left" 
            logoHeight={80}   // UKURAN LOGO DIPERBESAR JADI 100px (Sangat pas dan proporsional)
            gap={100}          // JARAK ANTAR LOGO DIPERLEBAR AGAR TIDAK DEMPET
            hoverSpeed={0} 
            scaleOnHover={true} 
            fadeOut={true} 
            fadeOutColor="#000000" 
            ariaLabel="Technology partners" 
          />
          
          {/* BARIS BAWAH (Ke Kanan) */}
          <LogoLoop 
            logos={toolLogos} 
            speed={60} 
            direction="right" 
            logoHeight={80}   // UKURAN SAMA BESAR
            gap={100}          // JARAK SAMA
            hoverSpeed={0} 
            scaleOnHover={true} 
            fadeOut={true} 
            fadeOutColor="#000000" 
            ariaLabel="Technology partners reverse" 
          />

        </div>
        </LazyMount>
      </section>

      {/* 6. PROJECTS SECTION - MODIFIED (INFINITE CAROUSEL + FILTER) */}
     <section id="projects" data-pause-offscreen className="cv-auto py-24 bg-zinc-950 border-b border-white/5 relative overflow-hidden flex flex-col justify-center">
        
        <div className="container mx-auto px-6 mb-10 md:pl-12">
           <div className="flex flex-col md:flex-row justify-between items-end gap-6">
             <div>
               <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tighter uppercase">Projek unggulan</h2>
               <div className="w-24 h-1 bg-white mt-4"></div>
             </div>

             {/* UI Filter Tabs */}
             <div className="flex gap-2 bg-zinc-900/50 p-1 rounded-lg border border-zinc-800">
               {['all', 'web', 'app'].map((cat) => (
                 <button 
                   key={cat}
                   onClick={() => setActiveCategory(cat)}
                   className={`px-6 py-2 rounded-md text-sm font-medium transition-all uppercase tracking-wide ${
                     activeCategory === cat 
                     ? 'bg-white text-black shadow-lg' 
                     : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                   }`}
                 >
                   {cat}
                 </button>
               ))}
             </div>
           </div>
        </div>

        {/* Infinite Carousel Container */}
        <div className="relative w-full overflow-hidden group">
           {/* Fade Effect Kiri & Kanan */}
           <div className="absolute top-0 left-0 z-10 w-12 md:w-32 h-full bg-gradient-to-r from-zinc-950 to-transparent pointer-events-none"></div>
           <div className="absolute top-0 right-0 z-10 w-12 md:w-32 h-full bg-gradient-to-l from-zinc-950 to-transparent pointer-events-none"></div>

           {/* Track Berjalan */}
           <div className="flex w-max animate-scroll">
              {/* Loop Data 2 kali agar animasi smooth tidak putus */}
              {[...filteredProjects, ...filteredProjects].map((project, index) => (
                <div 
                  key={`${project.id || project.title}-${index}`}
                  onClick={(e) => !e.target.closest("a") && navigate(projectPath(project))}
                  className="w-[85vw] md:w-[450px] mx-3 md:mx-4 bg-zinc-900/50 border border-zinc-800 flex flex-col relative hover:border-zinc-500 transition-colors duration-300 rounded-xl overflow-hidden shrink-0 group/card cursor-pointer"
                >
                  {/* Image Section */}
                  <div className="relative w-full h-48 md:h-60 overflow-hidden bg-black">
                    {/* --- MODIFIKASI DIMULAI DI SINI --- */}
                    <img 
                      src={project.image} 
                      alt={project.title} 
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-all duration-700 hover:scale-110 grayscale blur-md opacity-50 group-hover/card:grayscale-0 group-hover/card:blur-none group-hover/card:opacity-100" 
                    />
                    {/* --- MODIFIKASI SELESAI DI SINI --- */}
                    
                    {/* Badge Detail */}
                    <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-white text-xs flex items-center gap-1 border border-white/10 opacity-0 group-hover/card:opacity-100 transition-opacity">
                       <Eye size={12} /> Lihat detail
                    </div>

                    {/* Badge Duration */}
                    {project.duration && (
                      <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md border border-white/10 px-3 py-1 flex items-center gap-2 rounded-full">
                        <Clock size={12} className="text-zinc-400" />
                        <span className="text-xs text-zinc-300 font-mono tracking-tight">{project.duration}</span>
                      </div>
                    )}
                  </div>

                  {/* Content Section */}
                  <div className="p-5 flex flex-col flex-1 border-t border-zinc-800">
                    <div className="flex justify-between items-start mb-2">
                       <h3 className="text-lg md:text-xl font-bold text-white uppercase tracking-tight line-clamp-1">
                         <a {...linkProps(projectPath(project))} className="hover:underline underline-offset-4">{project.title}</a>
                       </h3>
                    </div>
                    
                    <p className="text-zinc-400 text-xs md:text-sm leading-relaxed mb-6 line-clamp-3">
                      {project.description}
                    </p>

                    <div className="mt-auto space-y-5">
                      {/* Icons */}
                      <div className="flex flex-wrap gap-2">
                        {project.techIcons.map((tech, i) => (
                          <div key={i} className="relative group/icon p-1.5 bg-zinc-950 border border-zinc-800 rounded-md">
                            <div className={`text-zinc-400 ${tech.color}`}>
                              {tech.icon}
                            </div>
                            <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-white text-black text-[10px] font-bold opacity-0 group-hover/icon:opacity-100 transition-opacity rounded pointer-events-none whitespace-nowrap">
                              {tech.name}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Links */}
                      <div className="flex gap-2 border-t border-zinc-800/50 pt-4">
                        <a href={project.github} onClick={() => trackEvent("project_source", project.id)} className="flex-1 flex items-center justify-center gap-2 py-2 bg-zinc-950 border border-zinc-800 text-zinc-400 text-xs uppercase tracking-wider hover:bg-white hover:text-black hover:border-white transition-all rounded group/btn">
                          <Github size={14} /> Source
                        </a>
                        <a href={project.link} onClick={() => trackEvent("project_visit", project.id)} className="flex-1 flex items-center justify-center gap-2 py-2 bg-zinc-950 border border-zinc-800 text-zinc-400 text-xs uppercase tracking-wider hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all rounded group/btn">
                          Visit <ExternalLink size={14} />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
           </div>
        </div>

      </section>
      
      {/* 7. CONTACT SECTION */}
      <section id="contact" className="cv-auto min-h-screen flex items-center justify-center border-t border-white/5 bg-black relative overflow-hidden md:pl-20">
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none" />
        <LazyMount className="w-full" fallback={<div className="h-[700px]" />}>
          <Contact />
        </LazyMount>
      </section>

      <Footer />
      <CvModal />
    </div>
  );
}

export default App;