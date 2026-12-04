import { useCallback, useEffect, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Clock, ExternalLink, FolderKanban, Github, MousePointerClick, Pencil, Plus, Trash2, X,
} from "lucide-react";
import { toCard } from "../techIcons";
import { btnGhost, btnPrimary, input, PageHeader, panel, Pill, Tabs } from "./ui";
import MediaField from "./MediaField";

const EMPTY = { title: "", category: "web", description: "", image: "", duration: "", tech: "", link: "", github: "", media: [] };
const COLUMNS = [
  { key: "web", title: "Website", bar: "bg-[#338ced]" },
  { key: "app", title: "Aplikasi", bar: "bg-orange-400" },
];
const pick = (p) => ({
  title: p.title, category: p.category, description: p.description, image: p.image,
  duration: p.duration, tech: p.tech, link: p.link, github: p.github, order: p.order,
  media: p.media || [],
});

export default function ProjectsPage({ api, authHeaders }) {
  const [projects, setProjects] = useState(null);
  const [clicks, setClicks] = useState({});
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState("grid");
  const [filter, setFilter] = useState("all");

  const load = useCallback(() => api("/projects").then(setProjects).catch((e) => setError(e.message)), [api]);
  useEffect(() => {
    load();
    api("/admin/stats?days=30")
      .then((s) => setClicks(Object.fromEntries(s.projects.map((p) => [p.key, p.count]))))
      .catch(() => {});
  }, [load, api]);

  const run = async (fn) => {
    setBusy(true);
    setError("");
    try {
      await fn();
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const toPayload = (p) => ({ ...p, tech: Array.isArray(p.tech) ? p.tech : String(p.tech).split(",") });

  const save = async (form) => {
    const { id, ...data } = form;
    const nextOrder = Math.max(-1, ...(projects || []).map((p) => p.order ?? 0)) + 1;
    const ok = await run(() =>
      id
        ? api(`/projects/${id}`, { method: "PUT", body: JSON.stringify(toPayload(pick({ ...data, order: data.order }))) })
        : api("/projects", { method: "POST", body: JSON.stringify(toPayload({ ...data, order: nextOrder })) })
    );
    if (!ok) return;
    // Only after a successful save: delete uploaded files that were removed from the gallery.
    const kept = new Set([...(form.media || []).map((m) => m.url), form.image]);
    for (const m of editing?.media || []) {
      if (m.url.startsWith("/uploads/") && !kept.has(m.url)) {
        api("/admin/upload", { method: "DELETE", body: JSON.stringify({ url: m.url }) }).catch(() => {});
      }
    }
    setEditing(null);
  };

  const remove = (p) => {
    if (confirm(`Hapus project "${p.title}"?`)) run(() => api(`/projects/${p.id}`, { method: "DELETE" }));
  };

  // Swap order with the neighbouring project in the same column.
  const move = (list, i, dir) => {
    const a = list[i];
    const b = list[i + dir];
    if (!a || !b) return;
    run(() =>
      Promise.all([
        api(`/projects/${a.id}`, { method: "PUT", body: JSON.stringify({ ...pick(a), order: b.order }) }),
        api(`/projects/${b.id}`, { method: "PUT", body: JSON.stringify({ ...pick(b), order: a.order }) }),
      ])
    );
  };

  const shown = (projects || []).filter((p) => filter === "all" || p.category === filter);

  const openNew = (category = "web") => setEditing({ ...EMPTY, category });
  const openEdit = (p) =>
    setEditing({
      ...p,
      tech: (p.tech || []).join(", "),
      // Older projects only have a single image: start their gallery with it.
      media: p.media?.length ? p.media : p.image ? [{ type: "image", url: p.image }] : [],
    });

  return (
    <div className="space-y-8">
      <PageHeader
        crumb="Project"
        title="Project Portfolio"
        icon={FolderKanban}
        actions={
          <button className={btnPrimary} onClick={() => openNew()}>
            <Plus size={16} /> Tambah project
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: `Semua (${projects?.length ?? 0})` },
            ...COLUMNS.map((c) => ({ value: c.key, label: `${c.title} (${projects?.filter((p) => p.category === c.key).length ?? 0})` })),
          ]}
        />
        <Tabs
          value={view}
          onChange={setView}
          options={[
            { value: "grid", label: "Grid" },
            { value: "list", label: "List" },
          ]}
        />
      </div>

      {error && <p className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm rounded-xl px-4 py-2">{error}</p>}

      {!projects ? (
        <div className="h-64 rounded-2xl bg-[#141416] animate-pulse" />
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5">
          {shown.map((p, i) => (
            <ProjectCard
              key={p.id}
              p={p}
              clicks={clicks[p.id] || 0}
              busy={busy}
              first={i === 0}
              last={i === shown.length - 1}
              onUp={() => move(shown, i, -1)}
              onDown={() => move(shown, i, 1)}
              onEdit={() => openEdit(p)}
              onDelete={() => remove(p)}
            />
          ))}
          <button
            className="min-h-64 flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#2c2c31] text-zinc-400 hover:text-white hover:border-[#338ced] hover:bg-[#338ced]/5 transition-colors"
            onClick={() => openNew(filter === "all" ? "web" : filter)}
          >
            <Plus size={22} /> Add New
          </button>
        </div>
      ) : (
        <ul className={`${panel} divide-y divide-[#232327]`}>
          {shown.map((p, i) => (
            <li key={p.id} className="flex items-center gap-4 p-3">
              {p.image ? (
                <img src={p.image} alt="" className="w-24 h-14 object-cover rounded-lg bg-black shrink-0" loading="lazy" />
              ) : (
                <div className="w-24 h-14 rounded-lg bg-[#232327] shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-white truncate">{p.title}</p>
                <p className="text-xs text-zinc-500">
                  {p.category === "web" ? "Website" : "Aplikasi"} · {(p.tech || []).join(", ")}
                </p>
              </div>
              <span className="hidden sm:flex items-center gap-1 text-xs text-zinc-400 tabular-nums">
                <MousePointerClick size={14} /> {clicks[p.id] || 0}
              </span>
              <CardActions
                busy={busy}
                first={i === 0}
                last={i === shown.length - 1}
                onUp={() => move(shown, i, -1)}
                onDown={() => move(shown, i, 1)}
                onEdit={() => openEdit(p)}
                onDelete={() => remove(p)}
              />
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <ProjectForm
          initial={editing}
          busy={busy}
          authHeaders={authHeaders}
          onCancel={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}

function ProjectCard({ p, clicks, busy, first, last, onUp, onDown, onEdit, onDelete }) {
  const card = toCard(p);
  return (
    <article className="group flex flex-col rounded-2xl border border-[#2a2a2f] bg-[#1c1c20] p-4 gap-3 hover:border-[#3a3a40] transition-colors">
      {p.image ? (
        <img src={p.image} alt="" loading="lazy" className="w-full aspect-[16/9] object-cover rounded-xl bg-black" />
      ) : (
        <div className="w-full aspect-[16/9] rounded-xl bg-[#232327]" />
      )}
      <div className="flex flex-wrap gap-1.5">
        <Pill tone={p.category === "web" ? "blue" : "orange"}>{p.category === "web" ? "Website" : "Aplikasi"}</Pill>
        {p.duration && (
          <Pill>
            <Clock size={12} /> {p.duration}
          </Pill>
        )}
      </div>
      <h3 className="text-white font-medium leading-snug line-clamp-2">{p.title}</h3>
      <div className="flex flex-wrap items-center gap-3 text-zinc-500">
        {card.techIcons.map((t, i) => (
          <span key={i} title={t.name} className={`${t.color} opacity-80`}>
            {t.icon}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between pt-3 border-t border-[#26262b]">
        <span className="flex items-center gap-3 text-xs text-zinc-400 tabular-nums">
          <span className="flex items-center gap-1" title="Klik Visit/Source 30 hari terakhir">
            <MousePointerClick size={14} /> {clicks}
          </span>
          {p.link && p.link !== "#" && (
            <a href={p.link} target="_blank" rel="noreferrer" className="hover:text-white" title="Buka demo">
              <ExternalLink size={14} />
            </a>
          )}
          {p.github && p.github !== "#" && (
            <a href={p.github} target="_blank" rel="noreferrer" className="hover:text-white" title="Buka GitHub">
              <Github size={14} />
            </a>
          )}
        </span>
        <CardActions horizontal busy={busy} first={first} last={last} onUp={onUp} onDown={onDown} onEdit={onEdit} onDelete={onDelete} />
      </div>
    </article>
  );
}

function CardActions({ horizontal, busy, first, last, onUp, onDown, onEdit, onDelete }) {
  return (
    <div className="flex gap-1 shrink-0">
      <IconBtn label="Geser ke depan" disabled={busy || first} onClick={onUp}>
        {horizontal ? <ArrowLeft size={15} /> : <ArrowUp size={15} />}
      </IconBtn>
      <IconBtn label="Geser ke belakang" disabled={busy || last} onClick={onDown}>
        {horizontal ? <ArrowRight size={15} /> : <ArrowDown size={15} />}
      </IconBtn>
      <IconBtn label="Edit" disabled={busy} onClick={onEdit}><Pencil size={15} /></IconBtn>
      <IconBtn label="Hapus" disabled={busy} onClick={onDelete} danger><Trash2 size={15} /></IconBtn>
    </div>
  );
}

function IconBtn({ children, label, danger, ...props }) {
  return (
    <button
      title={label}
      aria-label={label}
      className={`p-1.5 rounded-lg border border-[#2c2c31] disabled:opacity-30 ${danger ? "hover:bg-red-500/15 text-red-300" : "text-zinc-300 hover:bg-[#2a2a2f]"}`}
      {...props}
    >
      {children}
    </button>
  );
}

function ProjectForm({ initial, busy, authHeaders, onCancel, onSave }) {
  const [form, setForm] = useState(initial);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4">
      <form
        className="w-full max-w-2xl bg-[#18181b] border border-[#2c2c31] rounded-2xl p-6 space-y-4 my-8"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(form);
        }}
      >
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-white">{form.id ? "Edit project" : "Project baru"}</h2>
          <button type="button" onClick={onCancel} className="p-1 text-zinc-400 hover:text-white" aria-label="Tutup">
            <X size={20} />
          </button>
        </div>

        <Field label="Judul *">
          <input className={input} value={form.title} onChange={set("title")} required maxLength={120} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Kategori">
            <select className={input} value={form.category} onChange={set("category")}>
              <option value="web">Website</option>
              <option value="app">Aplikasi</option>
            </select>
          </Field>
          <Field label="Durasi">
            <input className={input} value={form.duration} onChange={set("duration")} placeholder="3 Months" />
          </Field>
        </div>
        <Field label="Deskripsi">
          <textarea className={`${input} min-h-28`} value={form.description} onChange={set("description")} maxLength={2000} />
        </Field>
        <div className="space-y-1">
          <span className="text-xs text-zinc-400">Gambar & video (yang bertanda Cover tampil di kartu project)</span>
          <MediaField
            value={form.media || []}
            onChange={(media) => setForm((f) => ({ ...f, media }))}
            cover={form.image}
            onCoverChange={(image) => setForm((f) => ({ ...f, image }))}
            authHeaders={authHeaders}
          />
        </div>
        <Field label="Teknologi (pisahkan dengan koma)">
          <input className={input} value={form.tech} onChange={set("tech")} placeholder="React, Express.js, PostgreSQL" />
          <div className="flex flex-wrap gap-3 mt-2">
            {toCard({ tech: String(form.tech).split(",").filter((t) => t.trim()) }).techIcons.map((t, i) => (
              <span key={i} className={`flex items-center gap-1 text-xs text-zinc-400 ${t.color}`}>
                {t.icon} {t.name.trim()}
              </span>
            ))}
          </div>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Link demo">
            <input className={input} value={form.link} onChange={set("link")} placeholder="https://…" />
          </Field>
          <Field label="Link GitHub">
            <input className={input} value={form.github} onChange={set("github")} placeholder="https://github.com/…" />
          </Field>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={btnGhost} onClick={onCancel}>
            Batal
          </button>
          <button type="submit" disabled={busy} className={btnPrimary}>
            {busy ? "Menyimpan…" : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs text-zinc-400">{label}</span>
      {children}
    </label>
  );
}
