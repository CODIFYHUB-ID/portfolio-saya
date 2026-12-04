import { useEffect, useRef, useState } from "react";
import { Download, Github, Linkedin, X } from "lucide-react";
import BorderGlow from "./components/BorderGlow/index";
import fotoRendy from "@/assets/foto.webp";
import { openCvModal } from "./components/CvModal";
import { navigate } from "./router";

const NAV_ITEMS = [
  { label: "Home", href: "#hero" },
  { label: "About", href: "#about" },
  { label: "Stack", href: "#tools" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

// Edge-only glow like the reference: warm highlight turning purple/pink, only on the border line.
const GLOW = {
  edgeOnly: true,
  glowColor: "40 80 80",
  colors: ["#c084fc", "#f472b6", "#38bdf8"],
  backgroundColor: "rgba(18, 20, 22, 0.62)",
  glowIntensity: 0.55,
  edgeSensitivity: 15,
};

const scrollToSection = (href) => {
  const el = document.querySelector(href);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - (href === "#hero" ? 0 : 96);
  window.scrollTo({ top, behavior: "smooth" });
};

/** Highlights the section currently in view. */
function useActiveSection() {
  const [active, setActive] = useState("#hero");
  useEffect(() => {
    const sections = NAV_ITEMS.map((i) => document.querySelector(i.href)).filter(Boolean);
    if (!sections.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(`#${visible.target.id}`);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  return active;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const panelRef = useRef(null);

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    if (location.pathname !== "/") return navigate(`/${href}`); // on a project page: back to home, then scroll
    scrollToSection(href);
  };

  // Close the menu on Escape or a click outside.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onClick = (e) => !panelRef.current?.contains(e.target) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onClick);
    };
  }, [open]);

  const activeLabel = NAV_ITEMS.find((i) => i.href === active)?.label ?? "Home";

  return (
    <div ref={panelRef} className="fixed top-4 inset-x-0 z-50 flex flex-col items-center px-4 pointer-events-none">
      <BorderGlow
        {...GLOW}
        borderRadius={999}
        glowRadius={14}
        coneSpread={12}
        className="pointer-events-auto w-full max-w-[640px] backdrop-blur-xl backdrop-saturate-150"
      >
        <nav className="relative flex items-center gap-2 p-1.5 overflow-hidden rounded-full" aria-label="Navigasi utama">
          {/* soft light sheen across the glass */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full opacity-70"
            style={{
              background:
                "radial-gradient(120% 140% at 58% 50%, rgba(148, 197, 205, 0.20) 0%, rgba(148, 197, 205, 0.06) 35%, transparent 65%)",
            }}
          />

          {/* Avatar orb */}
          <a
            href="#hero"
            onClick={(e) => go(e, "#hero")}
            className="relative shrink-0 w-11 h-11 rounded-full p-[2px] bg-gradient-to-br from-white/40 via-white/10 to-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_4px_14px_rgba(0,0,0,0.45)]"
            aria-label="Ke atas"
          >
            <img src={fotoRendy} alt="Rendy Krisna" className="w-full h-full rounded-full object-cover object-top" />
          </a>

          {/* Desktop links */}
          <ul className="relative hidden md:flex flex-1 items-center justify-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.href;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => go(e, item.href)}
                    aria-current={isActive ? "page" : undefined}
                    className={`block px-4 py-2 rounded-full text-sm transition-all duration-300 ${
                      isActive
                        ? "text-white bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_10px_rgba(0,0,0,0.35)]"
                        : "text-zinc-300 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Mobile: current section */}
          <span className="relative md:hidden flex-1 text-center text-sm font-medium text-zinc-200 tracking-wide">{activeLabel}</span>

          {/* Menu orb (three glass bars) */}
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="relative shrink-0 grid place-items-center w-11 h-11 rounded-full bg-white/[0.06] hover:bg-white/10 transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]"
          >
            {open ? (
              <X size={18} className="text-white" />
            ) : (
              <span className="flex flex-col gap-[3px]">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="block w-5 h-[5px] rounded-full bg-gradient-to-b from-white/60 to-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]" />
                ))}
              </span>
            )}
          </button>
        </nav>
      </BorderGlow>

      {/* Dropdown panel */}
      <div
        className={`pointer-events-auto mt-3 w-full max-w-[640px] origin-top transition-all duration-300 ${
          open ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
        }`}
        aria-hidden={!open}
      >
        <BorderGlow {...GLOW} borderRadius={28} glowRadius={14} coneSpread={18} className="backdrop-blur-xl">
          <div className="p-3 grid gap-1">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1 md:hidden">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  tabIndex={open ? 0 : -1}
                  onClick={(e) => go(e, item.href)}
                  className={`px-4 py-3 rounded-2xl text-sm text-center transition-colors ${
                    active === item.href ? "bg-white/10 text-white" : "text-zinc-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1">
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={() => {
                  setOpen(false);
                  openCvModal();
                }}
                className="flex items-center justify-center gap-2 px-3 py-3 rounded-2xl text-sm text-zinc-200 hover:bg-white/5 hover:text-white"
              >
                <Download size={16} /> CV
              </button>
              <a
                href="https://github.com/Rendkrisna19"
                target="_blank"
                rel="noreferrer"
                tabIndex={open ? 0 : -1}
                className="flex items-center justify-center gap-2 px-3 py-3 rounded-2xl text-sm text-zinc-200 hover:bg-white/5 hover:text-white"
              >
                <Github size={16} /> GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/rendy-krisna-27b6362a5"
                target="_blank"
                rel="noreferrer"
                tabIndex={open ? 0 : -1}
                className="flex items-center justify-center gap-2 px-3 py-3 rounded-2xl text-sm text-zinc-200 hover:bg-white/5 hover:text-white"
              >
                <Linkedin size={16} /> LinkedIn
              </a>
            </div>
          </div>
        </BorderGlow>
      </div>
    </div>
  );
}
