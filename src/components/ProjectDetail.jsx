import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Clock, ExternalLink, Github, Layers, X, ZoomIn } from "lucide-react";
import { linkProps, projectPath, slugify } from "../router";
import { trackEvent } from "../track";

const hasLink = (url) => url && url !== "#";

export default function ProjectDetail({ slug, projects }) {
  const index = projects.findIndex((p) => slugify(p.title) === slug);
  const project = projects[index];
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  useEffect(() => {
    if (!project) return;
    const prevTitle = document.title;
    document.title = `${project.title} | Portfolio Rendy Krisna`;
    trackEvent("project_detail", project.id);
    return () => {
      document.title = prevTitle;
    };
  }, [project]);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e) => e.key === "Escape" && setZoom(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [zoom]);

  const backToProjects = linkProps("/#projects");

  if (!project) {
    return (
      <main className="min-h-[70vh] flex flex-col items-center justify-center gap-6 px-6 pt-32 text-center">
        <h1 className="text-3xl font-bold text-white">Project tidak ditemukan</h1>
        <p className="text-zinc-400">Mungkin project ini sudah dihapus atau alamatnya berubah.</p>
        <a {...backToProjects} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-black font-bold">
          <ArrowLeft size={16} /> Kembali ke Projects
        </a>
      </main>
    );
  }

  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const others = projects.filter((p) => p !== project && p.category === project.category).slice(0, 3);

  return (
    <main className="relative pt-28 pb-24">
      <div className="absolute top-0 inset-x-0 h-[520px] bg-gradient-to-b from-zinc-900/60 to-transparent pointer-events-none" />

      <div className="relative container mx-auto px-6 max-w-6xl space-y-10">
        <a {...backToProjects} className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft size={16} /> Kembali ke Projects
        </a>

        {/* Header */}
        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-full bg-white/10 text-zinc-200 uppercase tracking-widest">
              {project.category === "app" ? "Aplikasi" : "Website"}
            </span>
            {project.duration && (
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/10 text-zinc-300">
                <Clock size={12} /> {project.duration}
              </span>
            )}
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tighter leading-tight">{project.title}</h1>
          <div className="flex flex-wrap gap-3">
            {hasLink(project.link) && (
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent("project_visit", project.id)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-black text-sm font-bold hover:bg-zinc-200"
              >
                Kunjungi situs <ExternalLink size={16} />
              </a>
            )}
            {hasLink(project.github) && (
              <a
                href={project.github}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent("project_source", project.id)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-zinc-700 text-white text-sm hover:bg-zinc-900"
              >
                <Github size={16} /> Source code
              </a>
            )}
          </div>
        </header>

        {/* Hero image */}
        {project.image && (
          <button
            type="button"
            onClick={() => setZoom(true)}
            className="group relative block w-full overflow-hidden rounded-3xl border border-white/10 bg-zinc-950"
            aria-label="Perbesar gambar"
          >
            <img src={project.image} alt={project.title} className="w-full max-h-[620px] object-cover object-top" />
            <span className="absolute bottom-4 right-4 flex items-center gap-1 px-3 py-1.5 rounded-full bg-black/70 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity">
              <ZoomIn size={14} /> Perbesar
            </span>
          </button>
        )}

        {/* Body */}
        <div className="grid lg:grid-cols-[1fr_320px] gap-10">
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-white">Tentang project</h2>
            <p className="text-zinc-300 leading-relaxed text-base md:text-lg whitespace-pre-line">{project.description}</p>
          </section>

          <aside className="space-y-6 rounded-3xl border border-white/10 bg-zinc-950/60 p-6 h-fit">
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Layers size={16} /> Teknologi
              </h3>
              <ul className="flex flex-wrap gap-2">
                {project.techIcons.map((t) => (
                  <li key={t.name} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900 text-sm text-zinc-300">
                    <span className={t.color}>{t.icon}</span> {t.name}
                  </li>
                ))}
              </ul>
            </div>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-zinc-500">Kategori</dt>
                <dd className="text-white">{project.category === "app" ? "Aplikasi" : "Website"}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Durasi</dt>
                <dd className="text-white">{project.duration || "–"}</dd>
              </div>
            </dl>
          </aside>
        </div>

        {/* Prev / next */}
        {projects.length > 1 && (
          <nav className="grid sm:grid-cols-2 gap-4 pt-6 border-t border-white/10" aria-label="Project lain">
            <a {...linkProps(projectPath(prev))} className="group rounded-2xl border border-white/10 p-5 hover:bg-white/[0.04] transition-colors">
              <span className="flex items-center gap-2 text-xs text-zinc-500">
                <ArrowLeft size={14} /> Sebelumnya
              </span>
              <span className="mt-1 block text-white font-medium line-clamp-1">{prev.title}</span>
            </a>
            <a {...linkProps(projectPath(next))} className="group rounded-2xl border border-white/10 p-5 text-right hover:bg-white/[0.04] transition-colors">
              <span className="flex items-center justify-end gap-2 text-xs text-zinc-500">
                Berikutnya <ArrowRight size={14} />
              </span>
              <span className="mt-1 block text-white font-medium line-clamp-1">{next.title}</span>
            </a>
          </nav>
        )}

        {others.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-xl font-semibold text-white">Project serupa</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {others.map((p) => (
                <a
                  key={p.id || p.title}
                  {...linkProps(projectPath(p))}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 hover:border-white/25 transition-colors"
                >
                  {p.image && <img src={p.image} alt="" loading="lazy" className="w-full aspect-video object-cover group-hover:scale-[1.03] transition-transform duration-500" />}
                  <p className="p-4 text-white font-medium line-clamp-1">{p.title}</p>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>

      {zoom && (
        <div className="fixed inset-0 z-[999] bg-black/95 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setZoom(false)}>
          <button className="absolute top-6 right-6 p-2 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white" aria-label="Tutup">
            <X size={22} />
          </button>
          <img src={project.image} alt={project.title} className="max-w-full max-h-[90vh] object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </main>
  );
}

