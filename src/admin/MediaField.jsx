import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Film, ImagePlus, Link2, Loader2, Star, Trash2, UploadCloud } from "lucide-react";
import { btnGhost, input } from "./ui";

const MAX_MB = 20;
const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime";

/** Shrinks photos in the browser before upload (max 1920px wide, WebP), so pages stay light. */
async function compressImage(file) {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1920 / bmp.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((r) => canvas.toBlob(r, "image/webp", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}

function uploadWithProgress(files, headers, onProgress) {
  return new Promise((resolve, reject) => {
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let body = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        /* non-JSON error page */
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(body);
      else reject(new Error(body.error || (xhr.status === 413 ? `File terlalu besar (maks ${MAX_MB} MB).` : `Upload gagal (${xhr.status}).`)));
    };
    xhr.onerror = () => reject(new Error("Koneksi terputus saat upload."));
    xhr.send(fd);
  });
}

/**
 * Gallery editor: upload several images/videos, reorder them, pick the cover, remove.
 * value: [{ type: "image" | "video", url }], cover: url of the card image.
 */
export default function MediaField({ value, onChange, cover, onCoverChange, authHeaders }) {
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const [urlInput, setUrlInput] = useState("");

  const addFiles = async (fileList) => {
    const files = [...fileList];
    if (!files.length) return;
    setError("");
    const tooBig = files.find((f) => f.size > MAX_MB * 1024 * 1024 && !f.type.startsWith("image/"));
    if (tooBig) return setError(`"${tooBig.name}" lebih dari ${MAX_MB} MB.`);
    setProgress(0);
    try {
      const prepared = await Promise.all(files.map(compressImage));
      const stillBig = prepared.find((f) => f.size > MAX_MB * 1024 * 1024);
      if (stillBig) throw new Error(`"${stillBig.name}" lebih dari ${MAX_MB} MB.`);
      const uploaded = await uploadWithProgress(prepared, await authHeaders(), setProgress);
      const next = [...value, ...uploaded.map(({ type, url }) => ({ type, url }))];
      onChange(next);
      if (!cover) onCoverChange(next.find((m) => m.type === "image")?.url || "");
    } catch (e) {
      setError(e.message);
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const move = (i, dir) => {
    const next = [...value];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
  };

  const remove = (i) => {
    const item = value[i];
    const next = value.filter((_, j) => j !== i);
    onChange(next);
    if (item.url === cover) onCoverChange(next.find((m) => m.type === "image")?.url || "");
  };

  const addUrl = () => {
    const url = urlInput.trim();
    if (!url) return;
    const type = /\.(mp4|webm|mov)(\?|$)/i.test(url) ? "video" : "image";
    const next = [...value, { type, url }];
    onChange(next);
    if (!cover && type === "image") onCoverChange(url);
    setUrlInput("");
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => (e.preventDefault(), setDrag(true))}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => progress === null && inputRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
          drag ? "border-[#338ced] bg-[#338ced]/10" : "border-[#2c2c31] hover:border-[#3a3a40] bg-[#141416]"
        }`}
      >
        <input ref={inputRef} type="file" multiple accept={ACCEPT} className="hidden" onChange={(e) => addFiles(e.target.files)} />
        {progress === null ? (
          <>
            <UploadCloud className="mx-auto text-zinc-400" size={28} />
            <p className="mt-2 text-sm text-zinc-200">Klik atau seret gambar / video ke sini</p>
            <p className="text-xs text-zinc-500">Bisa banyak sekaligus · JPG, PNG, WebP, GIF, MP4, WebM · video maks {MAX_MB} MB</p>
          </>
        ) : (
          <div className="space-y-2">
            <p className="flex items-center justify-center gap-2 text-sm text-zinc-200">
              <Loader2 size={16} className="animate-spin" /> Mengupload… {progress}%
            </p>
            <div className="h-2 rounded-full bg-[#232327] overflow-hidden">
              <div className="h-full bg-[#338ced] transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </div>

      {error && <p className="text-sm text-red-300">{error}</p>}

      {value.length > 0 && (
        <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {value.map((m, i) => (
            <li key={m.url + i} className="relative rounded-xl overflow-hidden border border-[#2c2c31] bg-black group">
              {m.type === "video" ? (
                <video src={m.url} className="w-full aspect-video object-cover" muted preload="metadata" />
              ) : (
                <img src={m.url} alt="" className="w-full aspect-video object-cover" loading="lazy" />
              )}
              <span className="absolute top-2 left-2 flex gap-1">
                {m.type === "video" && (
                  <span className="flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] text-white">
                    <Film size={11} /> Video
                  </span>
                )}
                {m.url === cover && (
                  <span className="flex items-center gap-1 rounded-md bg-[#338ced] px-1.5 py-0.5 text-[10px] text-white">
                    <Star size={11} /> Cover
                  </span>
                )}
              </span>
              <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 p-1.5 bg-gradient-to-t from-black/90 to-transparent">
                <div className="flex gap-1">
                  <MiniBtn label="Geser kiri" disabled={i === 0} onClick={() => move(i, -1)}><ArrowLeft size={13} /></MiniBtn>
                  <MiniBtn label="Geser kanan" disabled={i === value.length - 1} onClick={() => move(i, 1)}><ArrowRight size={13} /></MiniBtn>
                </div>
                <div className="flex gap-1">
                  {m.type === "image" && m.url !== cover && (
                    <MiniBtn label="Jadikan cover" onClick={() => onCoverChange(m.url)}><Star size={13} /></MiniBtn>
                  )}
                  <MiniBtn label="Hapus" danger onClick={() => remove(i)}><Trash2 size={13} /></MiniBtn>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            className={`${input} pl-8`}
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addUrl())}
            placeholder="atau tempel URL gambar/video (https://… atau /images/…)"
          />
        </div>
        <button type="button" className={btnGhost} onClick={addUrl}>
          <ImagePlus size={16} /> Tambah
        </button>
      </div>
    </div>
  );
}

function MiniBtn({ children, label, danger, ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={`grid place-items-center w-7 h-7 rounded-md bg-black/60 border border-white/10 disabled:opacity-30 ${
        danger ? "text-red-300 hover:bg-red-500/30" : "text-white hover:bg-white/20"
      }`}
      {...props}
    >
      {children}
    </button>
  );
}
