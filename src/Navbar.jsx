import React, { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Menu, X } from "lucide-react";
import TextType from "./components/TextType/index";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const linkRefs = useRef([]);
  const tl = useRef(null);

  const navItems = [
    { label: "Home", href: "#hero" },
    { label: "About", href: "#about" },
    { label: "Stack", href: "#tools" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
  ];

  // --- Animasi Mobile Menu (GSAP) ---
  useEffect(() => {
    tl.current = gsap.timeline({ paused: true });

    tl.current
      .to(menuRef.current, {
        height: "100vh",
        duration: 0.5,
        ease: "power3.inOut",
        transformOrigin: "top",
      })
      .from(linkRefs.current, {
        y: 50,
        opacity: 0,
        stagger: 0.1,
        duration: 0.4,
        ease: "back.out(1.7)",
      }, "-=0.2");
  }, []);

  // Handle Buka/Tutup Menu Mobile
  useEffect(() => {
    if (isOpen) {
      tl.current.play();
      document.body.style.overflow = 'hidden'; // Kunci scroll body saat menu buka
    } else {
      tl.current.reverse();
      document.body.style.overflow = 'auto';
    }
  }, [isOpen]);

  // --- FUNGSI SUPER SMOOTH SCROLL ---
  // Menangani klik link dengan deteksi Lenis atau Fallback Native
  const handleLinkClick = (e, href) => {
    e.preventDefault(); 
    setIsOpen(false); // Tutup menu mobile otomatis

    const targetElement = document.querySelector(href);
    if (!targetElement) return;

    // 1. Integrasi Lenis (Jika Anda pasang window.lenis di App.jsx)
    // Ini memberikan efek momentum scroll yang paling smooth
    if (window.lenis) {
      window.lenis.scrollTo(targetElement, {
        offset: -80, // Tinggi navbar
        duration: 1.5,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) // Easing custom
      });
    } 
    // 2. Fallback Native (Jika tidak pakai Lenis)
    else {
      const headerOffset = 80;
      const elementPosition = targetElement.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  return (
    <>
      {/* --- NAVBAR UTAMA --- */}
      <nav className="fixed top-0 left-0 w-full z-50 px-6 py-4 transition-all duration-300 bg-black/50 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* 1. LOGO KIRI */}
          <a 
            href="#hero" 
            onClick={(e) => handleLinkClick(e, '#hero')} 
            className="z-[60] flex items-center cursor-pointer group"
          >
             <div className="text-xl md:text-2xl font-bold tracking-wide">
                <TextType
                  text={["Rendy Krisna", "Fullstack Dev"]} 
                  typingSpeed={100}
                  deletingSpeed={50}
                  pauseDuration={2000}
                  textColors={['#ffffff', '#bababa']} 
                  cursorCharacter="_"
                  cursorClassName="text-white-500"
                  loop={true} 
                />
             </div>
          </a>

          {/* 2. MENU DESKTOP */}
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className="relative text-sm font-medium text-gray-300 hover:text-white transition-colors group py-2"
              >
                {item.label}
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-white transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </div>

          {/* 3. TOMBOL HAMBURGER */}
          <button 
            className="md:hidden text-white z-[60] focus:outline-none p-2"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle Menu"
          >
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </nav>

      {/* --- OVERLAY MOBILE MENU --- */}
      <div 
        ref={menuRef} 
        className="fixed top-0 left-0 w-full h-0 bg-black z-40 overflow-hidden flex flex-col items-center justify-center"
      >
        <div className="flex flex-col gap-8 text-center">
          {navItems.map((item, index) => (
            <a
              key={item.label}
              href={item.href}
              ref={(el) => (linkRefs.current[index] = el)}
              onClick={(e) => handleLinkClick(e, item.href)}
              className="text-4xl font-bold text-zinc-400 hover:text-white transition-colors tracking-tight"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </>
  );
};

export default Navbar;