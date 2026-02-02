import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

const DEFAULT_ITEMS = [
  { label: 'Home', href: '#hero', rotation: -5, hoverStyles: { bgColor: '#3b82f6', textColor: 'white' } },
  { label: 'About', href: '#about', rotation: 5, hoverStyles: { bgColor: '#10b981', textColor: 'white' } },
  { label: 'Projects', href: '#projects', rotation: -5, hoverStyles: { bgColor: '#f59e0b', textColor: 'white' } },
  { label: 'Contact', href: '#contact', rotation: 5, hoverStyles: { bgColor: '#ef4444', textColor: 'white' } },
];

export default function BubbleMenu({
  logo,
  onMenuClick,
  className,
  style,
  menuAriaLabel = 'Toggle menu',
  menuBg = '#ffffff',
  menuContentColor = '#111111',
  useFixedPosition = false,
  items,
  animationEase = 'back.out(1.5)',
  animationDuration = 0.5,
  staggerDelay = 0.1
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const overlayRef = useRef(null);
  const bubblesRef = useRef([]);
  const labelRefs = useRef([]);
  const menuItems = items?.length ? items : DEFAULT_ITEMS;

  // --- Styles Container ---
  const containerClassName = [
    'bubble-menu',
    useFixedPosition ? 'fixed' : 'absolute',
    'left-0 right-0 top-6', // Posisi dari atas
    'flex items-center justify-between',
    'gap-4 px-6 md:px-12', // Padding horizontal
    'pointer-events-none',
    'z-[1001]',
    'font-poppins', // Tambahkan class font jika pakai Tailwind, atau style manual
    className
  ].filter(Boolean).join(' ');

  const handleToggle = () => {
    const nextState = !isMenuOpen;
    if (nextState) setShowOverlay(true);
    setIsMenuOpen(nextState);
    onMenuClick?.(nextState);
  };

  // --- GSAP Animation Logic (Sama, tapi dioptimalkan) ---
  useEffect(() => {
    const overlay = overlayRef.current;
    const bubbles = bubblesRef.current.filter(Boolean);
    const labels = labelRefs.current.filter(Boolean);
    if (!overlay || !bubbles.length) return;

    if (isMenuOpen) {
      gsap.set(overlay, { display: 'flex' });
      gsap.killTweensOf([...bubbles, ...labels]);
      gsap.set(bubbles, { scale: 0, transformOrigin: '50% 50%' });
      gsap.set(labels, { y: 24, autoAlpha: 0 });

      bubbles.forEach((bubble, i) => {
        const delay = i * staggerDelay + gsap.utils.random(-0.02, 0.02);
        const tl = gsap.timeline({ delay });
        tl.to(bubble, { scale: 1, duration: animationDuration, ease: animationEase });
        if (labels[i]) {
          tl.to(labels[i], { y: 0, autoAlpha: 1, duration: animationDuration, ease: 'power3.out' }, '-=0.4');
        }
      });
    } else if (showOverlay) {
      gsap.killTweensOf([...bubbles, ...labels]);
      gsap.to(labels, { y: 24, autoAlpha: 0, duration: 0.2 });
      gsap.to(bubbles, {
        scale: 0,
        duration: 0.2,
        ease: 'power3.in',
        onComplete: () => {
          gsap.set(overlay, { display: 'none' });
          setShowOverlay(false);
        }
      });
    }
  }, [isMenuOpen, showOverlay, animationEase, animationDuration, staggerDelay]);

  // --- Resize Handler for Rotation ---
  useEffect(() => {
    const handleResize = () => {
      if (isMenuOpen) {
        const bubbles = bubblesRef.current.filter(Boolean);
        const isDesktop = window.innerWidth >= 768;
        bubbles.forEach((bubble, i) => {
          const item = menuItems[i];
          if (bubble && item) {
            // Disable rotation on mobile for cleaner look
            const rotation = isDesktop ? (item.rotation ?? 0) : 0; 
            gsap.set(bubble, { rotation });
          }
        });
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize(); // Call once on mount
    return () => window.removeEventListener('resize', handleResize);
  }, [isMenuOpen, menuItems]);

  return (
    <>
      <style>{`
        /* Import Font Poppins jika belum ada di index.css */
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');

        .bubble-menu {
          font-family: 'Poppins', sans-serif;
        }

        .bubble-menu .menu-line {
          transition: transform 0.3s ease, background 0.3s ease;
          transform-origin: center;
        }

        /* --- LOGIC GRID RESPONSIVE --- */
        .bubble-menu-items .pill-list {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 15px; /* Jarak antar bubble */
          max-width: 900px;
        }

        .bubble-menu-items .pill-col {
          flex: 0 0 auto;
          display: flex;
          justify-content: center;
        }

        /* Desktop: Baris rapi */
        @media (min-width: 768px) {
           .bubble-menu-items .pill-link:hover {
            transform: rotate(var(--item-rot)) scale(1.05);
            background: var(--hover-bg) !important;
            color: var(--hover-color) !important;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
          }
        }

        /* Mobile: Tumpuk vertikal tapi rapi */
        @media (max-width: 767px) {
          .bubble-menu-items .pill-link {
            min-height: 60px !important;
            padding: 0 30px !important;
            font-size: 1.2rem !important;
          }
          .bubble-menu-items .pill-link:hover {
             background: var(--hover-bg) !important;
             color: var(--hover-color) !important;
          }
        }
      `}</style>

      {/* --- Main Navigation Bar (Floating) --- */}
      <nav className={containerClassName} style={style} aria-label="Main navigation">
        
        {/* LOGO */}
        <div className="bubble logo-bubble flex items-center justify-center rounded-full bg-white shadow-lg pointer-events-auto h-12 px-6"
             style={{ background: menuBg }}>
           <span className="font-bold text-lg tracking-wide" style={{ color: menuContentColor }}>
             {logo || 'RB'}
           </span>
        </div>

        {/* TOGGLE BUTTON */}
        <button
          type="button"
          className={`bubble toggle-bubble flex flex-col items-center justify-center rounded-full bg-white shadow-lg pointer-events-auto w-12 h-12 cursor-pointer transition-transform hover:scale-105 ${isMenuOpen ? 'bg-gray-100' : ''}`}
          onClick={handleToggle}
          aria-label={menuAriaLabel}
          aria-pressed={isMenuOpen}
          style={{ background: menuBg }}
        >
          <span className="menu-line block rounded-full"
            style={{ width: 20, height: 2, background: menuContentColor, transform: isMenuOpen ? 'translateY(3px) rotate(45deg)' : 'translateY(-2px)' }} />
          <span className="menu-line block rounded-full"
            style={{ width: 20, height: 2, background: menuContentColor, transform: isMenuOpen ? 'translateY(-3px) rotate(-45deg)' : 'translateY(2px)' }} />
        </button>
      </nav>

      {/* --- OVERLAY MENU ITEMS --- */}
      {showOverlay && (
        <div
          ref={overlayRef}
          className={`bubble-menu-items fixed inset-0 flex items-center justify-center pointer-events-none z-[1000]`}
          style={{
            background: 'rgba(0,0,0,0.6)', // Background redup di belakang menu
            backdropFilter: 'blur(5px)'    // Efek blur kaca
          }}
          aria-hidden={!isMenuOpen}
        >
          {/* Klik overlay untuk tutup (Opsional) */}
          <div className="absolute inset-0 pointer-events-auto" onClick={handleToggle} />

          <ul className="pill-list list-none p-0 m-0 pointer-events-auto relative z-10">
            {menuItems.map((item, idx) => (
              <li key={idx} className="pill-col">
                <a
                  href={item.href}
                  className="pill-link rounded-full bg-white text-black shadow-xl flex items-center justify-center relative transition-all duration-300 no-underline"
                  style={{
                    '--item-rot': `${item.rotation ?? 0}deg`,
                    '--hover-bg': item.hoverStyles?.bgColor || '#333',
                    '--hover-color': item.hoverStyles?.textColor || '#fff',
                    background: menuBg,
                    color: menuContentColor,
                    
                    // --- UKURAN DIPERBAIKI (Tidak pakai clamp raksasa) ---
                    minHeight: '80px', // Tinggi standar desktop
                    minWidth: '180px', // Lebar minimal
                    padding: '0 40px',
                    fontSize: '1.5rem', // Ukuran font wajar
                    fontWeight: 600,    // Poppins SemiBold
                    transform: `rotate(${item.rotation ?? 0}deg)`,
                    willChange: 'transform'
                  }}
                  ref={el => (bubblesRef.current[idx] = el)}
                  onClick={() => handleToggle()} // Tutup menu saat link diklik
                >
                  <span ref={el => (labelRefs.current[idx] = el)}>
                    {item.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}