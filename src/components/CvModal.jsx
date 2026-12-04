/* eslint-disable react-refresh/only-export-components -- exports openCvModal helper with the modal */
import { useEffect, useRef, useState } from "react";
import { Download, Eye, FileText, X } from "lucide-react";
import { trackEvent } from "../track";

export const CV_OPTIONS = [
  {
    key: "fullstack",
    title: "Fullstack Developer",
    summary: "React, Next.js, Node.js, Express, integrasi AI, SEO & GEO.",
    file: "/cv/fullstack-developer.pdf",
    downloadAs: "CV_Muhammad-Rendy-Krisna_Fullstack-Developer.pdf",
  },
  {
    key: "backend",
    title: "Backend Developer",
    summary: "REST API, database, Express, Laravel, Python, Docker & CI/CD.",
    file: "/cv/backend-developer.pdf",
    downloadAs: "CV_Muhammad-Rendy-Krisna_Backend-Developer.pdf",
  },
  {
    key: "it-programmer",
    title: "IT Programmer",
    summary: "Sistem informasi internal, otomasi proses, deployment & pelatihan.",
    file: "/cv/it-programmer.pdf",
    downloadAs: "CV_Muhammad-Rendy-Krisna_IT-Programmer.pdf",
  },
];

/** Opens the CV picker from anywhere (hero button, navbar menu, ...). */
export const openCvModal = () => window.dispatchEvent(new Event("open-cv-modal"));

export default function CvModal() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("open-cv-modal", onOpen);
    return () => window.removeEventListener("open-cv-modal", onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-zinc-950/90 p-6 md:p-8 shadow-2xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          onClick={() => setOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/10"
          aria-label="Tutup"
        >
          <X size={18} />
        </button>

        <h2 id="cv-modal-title" className="text-2xl font-bold text-white tracking-tight">
          Pilih CV
        </h2>
        <p className="mt-1 text-sm text-zinc-400">Tiga versi CV, masing-masing disesuaikan untuk posisi yang berbeda.</p>

        <ul className="mt-6 space-y-3">
          {CV_OPTIONS.map((cv) => (
            <li
              key={cv.key}
              className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 hover:border-white/25 hover:bg-white/[0.06] transition-colors"
            >
              <span className="grid place-items-center w-11 h-11 shrink-0 rounded-xl bg-white/10 text-white">
                <FileText size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-white">{cv.title}</p>
                <p className="text-xs text-zinc-400 leading-relaxed">{cv.summary}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <a
                  href={cv.file}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-full border border-white/10 text-zinc-300 hover:text-white hover:bg-white/10"
                  aria-label={`Lihat CV ${cv.title}`}
                  title="Lihat"
                >
                  <Eye size={16} />
                </a>
                <a
                  href={cv.file}
                  download={cv.downloadAs}
                  onClick={() => trackEvent("cv_download", undefined, cv.key)}
                  className="p-2.5 rounded-full bg-white text-black hover:bg-zinc-200"
                  aria-label={`Download CV ${cv.title}`}
                  title="Download"
                >
                  <Download size={16} />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
