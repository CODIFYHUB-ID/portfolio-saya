// src/components/Footer/index.jsx
import React from 'react';
import { ArrowUp, Heart } from 'lucide-react';
import { SiGithub, SiLinkedin, SiInstagram, SiWhatsapp } from 'react-icons/si';

const Footer = () => {
  
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { icon: <SiGithub size={18} />, href: "https://github.com", label: "GitHub" },
    { icon: <SiLinkedin size={18} />, href: "https://linkedin.com", label: "LinkedIn" },
    { icon: <SiInstagram size={18} />, href: "https://instagram.com", label: "Instagram" },
    { icon: <SiWhatsapp size={18} />, href: "https://wa.me/6281234567890", label: "WhatsApp" },
  ];

  const navLinks = [
    { name: "Home", href: "#hero" },
    { name: "About", href: "#about" },
    { name: "Stack", href: "#tools" },
    { name: "Projects", href: "#projects" },
    { name: "Contact", href: "#contact" },
  ];

  return (
    <footer className="bg-black border-t border-white/5 pt-16 pb-8 relative overflow-hidden md:pl-20">
      
      {/* Background Glow (Optional) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"></div>

      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          
          {/* 1. Brand / Logo Area */}
          <div className="col-span-1 md:col-span-2 space-y-4">
            <h3 className="text-2xl font-bold text-white tracking-tighter">
              Rendy Krisna<span className="text-blue-500">.</span>
            </h3>
            <p className="text-zinc-500 text-sm leading-relaxed max-w-sm">
              Fullstack Developer yang berfokus pada performa, desain minimalis, dan pengalaman pengguna yang interaktif.
            </p>
          </div>

          {/* 2. Quick Links */}
          <div className="space-y-4">
            <h4 className="text-white font-semibold tracking-wide">Explore</h4>
            <ul className="space-y-2">
              {navLinks.map((link, index) => (
                <li key={index}>
                  <a 
                    href={link.href} 
                    className="text-zinc-500 text-sm hover:text-white transition-colors duration-300"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Connect */}
          <div className="space-y-4">
            <h4 className="text-white font-semibold tracking-wide">Connect</h4>
            <div className="flex gap-4">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="w-10 h-10 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 hover:scale-110 transition-all duration-300"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Copyright */}
          <p className="text-zinc-600 text-xs text-center md:text-left">
            © {currentYear} Rendy Krisna. All rights reserved. <br className="hidden md:block"/>
            Built with <span className="text-zinc-400">React</span> & <span className="text-zinc-400">Tailwind CSS</span>.
          </p>

          {/* Back to Top Button */}
          <button 
            onClick={scrollToTop}
            className="group flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-white/10 rounded-full text-xs text-zinc-400 hover:text-white hover:border-white/30 transition-all active:scale-95"
          >
            Back to Top
            <ArrowUp size={14} className="group-hover:-translate-y-1 transition-transform duration-300" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;