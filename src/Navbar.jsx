import React, { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Menu, X } from "lucide-react";
import TextType from "./components/TextType/index"; // Import komponen TextType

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

  // --- Animasi Mobile Menu ---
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
      document.body.style.overflow = 'hidden';
    } else {
      tl.current.reverse();
      document.body.style.overflow = 'auto';
    }
  }, [isOpen]);

  // --- FUNGSI SMOOTH SCROLL ---
  // Menangani klik link (Desktop & Mobile) dengan offset agar tidak ketutup navbar
  const handleLinkClick = (e, href) => {
    e.preventDefault(); // Mencegah loncat langsung
    setIsOpen(false);   // Tutup menu mobile jika terbuka

    const element = document.querySelector(href);
    if (element) {
      // Hitung posisi dengan offset (misal tinggi navbar 80px)
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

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
          
          {/* 1. LOGO KIRI (Text Type React Bits) */}
          <div className="z-[60] flex items-center cursor-pointer" onClick={(e) => handleLinkClick(e, '#hero')}>
             <div className="text-xl md:text-2xl font-bold tracking-wide">
                <TextType
                  // Text bergantian agar efek warnanya terlihat
                  text={["Rendy Krisna", "Fullstack Dev"]} 
                  // Kecepatan ngetik
                  typingSpeed={100}
                  deletingSpeed={50}
                  pauseDuration={2000}
                  // Warna: Index 0 (Rendy Krisna) = Putih, Index 1 (Fullstack) = Ungu
                  textColors={['#ffffff', '#bababa']} 
                  cursorCharacter="_"
                  cursorClassName="text-white-500"
                  loop={true} 
                />
             </div>
          </div>

          {/* 2. MENU DESKTOP (Hidden di HP) */}
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)} // Pakai smooth scroll handler
                className="relative text-sm font-medium text-gray-300 hover:text-white transition-colors group py-2"
              >
                {item.label}
                {/* Garis Bawah Animasi */}
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-white-500 transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </div>

          {/* 3. TOMBOL HAMBURGER (Visible di HP) */}
          <button 
            className="md:hidden text-white z-[60] focus:outline-none"
            onClick={() => setIsOpen(!isOpen)}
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
        <div className="flex flex-col gap-6 text-center">
          {navItems.map((item, index) => (
            <a
              key={item.label}
              href={item.href}
              ref={(el) => (linkRefs.current[index] = el)}
              onClick={(e) => handleLinkClick(e, item.href)} // Pakai smooth scroll handler
              className="text-4xl font-bold text-white hover:text-white-500 transition-colors"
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