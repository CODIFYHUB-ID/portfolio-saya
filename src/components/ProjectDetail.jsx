import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Clock, ExternalLink, Github, Layers, Play, X, ZoomIn } from "lucide-react";
import { linkProps, projectPath, slugify } from "../router";
import { trackEvent } from "../track";

const hasLink = (url) => url && url !== "#";

export default function ProjectDetail({ slug, projects }) {
  const index = projects.findIndex((p) => slugify(p.title) === slug);
  const project = projects[index];

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  useEffect(() => {
    if (!project) return;
    const prevTitle = document.title;
    document.title = `${project.title} | Project Rendy Krisna`;
    trackEvent("project_detail", project.id);
    return () => {
      document.title = prevTitle;
    };
  }, [project]);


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

        {/* Gallery: images and videos */}
        <Gallery key={slug} project={project} />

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

    </main>
  );
}


/** Main viewer + thumbnails for a project's images and videos, with a zoom view for images. */
function Gallery({ project }) {
  const items = project.media?.length ? project.media : project.image ? [{ type: "image", url: project.image }] : [];
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const current = items[index];

  const go = (dir) => setIndex((i) => (i + dir + items.length) % items.length);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setZoom(false);
      if (items.length > 1 && e.key === "ArrowRight") go(1);
      if (items.length > 1 && e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  if (!current) return null;

  return (
    <section className="space-y-3" aria-label="Galeri project">
      <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-950">
        {current.type === "video" ? (
          <video key={current.url} src={current.url} controls playsInline preload="metadata" className="w-full max-h-[620px] bg-black" />
        ) : (
          <button type="button" onClick={() => setZoom(true)} className="block w-full" aria-label="Perbesar gambar">
            <img src={current.url} alt={`${project.title} (${index + 1}/${items.length})`} className="w-full max-h-[620px] object-contain bg-black" />
            <span className="absolute bottom-4 right-4 flex items-center gap-1 px-3 py-1.5 rounded-full bg-black/70 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity">
              <ZoomIn size={14} /> Perbesar
            </span>
          </button>
        )}

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Sebelumnya"
              className="absolute left-3 top-1/2 -translate-y-1/2 grid place-items-center w-10 h-10 rounded-full bg-black/60 border border-white/15 text-white hover:bg-black/80"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Berikutnya"
              className="absolute right-3 top-1/2 -translate-y-1/2 grid place-items-center w-10 h-10 rounded-full bg-black/60 border border-white/15 text-white hover:bg-black/80"
            >
              <ChevronRight size={20} />
            </button>
            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/70 text-xs text-white tabular-nums">
              {index + 1} / {items.length}
            </span>
          </>
        )}
      </div>

      {items.length > 1 && (
        <ul className="flex gap-3 overflow-x-auto pb-1">
          {items.map((m, i) => (
            <li key={m.url + i} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Tampilkan ${m.type === "video" ? "video" : "gambar"} ${i + 1}`}
                aria-current={i === index}
                className={`relative block w-28 md:w-36 aspect-video overflow-hidden rounded-xl border-2 transition-colors ${
                  i === index ? "border-white" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                {m.type === "video" ? (
                  <>
                    <video src={m.url} muted preload="metadata" className="w-full h-full object-cover bg-black" />
                    <span className="absolute inset-0 grid place-items-center bg-black/30">
                      <Play size={18} className="text-white" />
                    </span>
                  </>
                ) : (
                  <img src={m.url} alt="" loading="lazy" className="w-full h-full object-cover bg-black" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {zoom && current.type === "image" && (
        <div className="fixed inset-0 z-[999] bg-black/95 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setZoom(false)}>
          <button className="absolute top-6 right-6 p-2 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white" aria-label="Tutup">
            <X size={22} />
          </button>
          <img src={current.url} alt={project.title} className="max-w-full max-h-[90vh] object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </section>
  );
}
