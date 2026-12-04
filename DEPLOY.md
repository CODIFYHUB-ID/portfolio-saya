# Deploy ke Shared Hosting Node.js (Hostinger / cPanel)

Satu aplikasi Node.js menjalankan semuanya: website, API `/api`, admin `/admin`, `sitemap.xml`, dan `robots.txt`.

| Pengaturan di panel | Isi |
|---|---|
| Preset framework | Express |
| Versi Node.js | 20.x atau 22.x |
| Root directory | `./` |
| Package manager | npm |
| Entry file | `server.js` |
| Build command | kosongkan. Folder `dist/` sudah di-build di komputer dan ikut di-commit, karena shared hosting mematikan proses build yang berat. |

## 1. Environment variables

File **`.env.production`** sudah berisi semua nilai asli, siap salin. File ini tidak masuk git. Ada dua cara memakainya:

- **Cara A (paling mudah):** upload `.env.production` ke folder aplikasi di hosting. Server membacanya sendiri saat start, dan `npm run build` juga memakainya.
- **Cara B:** salin isinya satu per satu ke panel hosting (Node.js → Environment variables). Nilai dari panel selalu menang atas isi file.

Contoh tanpa rahasia ada di `.env.production.example`.

> `VITE_FIREBASE_*` dipakai saat **build**. Kalau nilainya diubah, jalankan `npm run build` lagi.

## 2. Upload dan jalankan

**Opsi 1: build di hosting.** Upload semua file kecuali `node_modules/` dan `dist/`, lalu di panel klik *Install (npm install)*, lalu *Build (`npm run build`)*, lalu *Start*.

**Opsi 2: build di komputer sendiri** (kalau hosting tidak bisa menjalankan build):

```bash
npm run build
```

Upload folder `dist/`, `server/`, `api/`, `public/`, file `server.js`, `package.json`, `package-lock.json`, dan `.env.production`. Di hosting jalankan `npm install --omit=dev`, lalu start.

Deploy dari GitHub (Hostinger "Deploy from repository"): setiap kali kode berubah, jalankan dulu `npm run build` di komputer, commit folder `dist/` juga, push ke `main`, lalu klik *Redeploy*. Environment variables diisi di panel. `VITE_FIREBASE_*` ikut masuk saat build di komputer, dari `.env` / `.env.production`.

Setelah jalan, cek:

- `https://rendy-krisna.my.id/api/health` → `{"ok":true,"store":"firestore"}`
- `https://rendy-krisna.my.id/sitemap.xml` → daftar URL
- `https://rendy-krisna.my.id/admin` → halaman login

## Upload gambar & video

- Upload dari `/admin` (beberapa gambar sekaligus, video MP4/WebM/MOV maksimal 20 MB). Gambar otomatis dikecilkan dan diubah ke WebP di browser sebelum diupload.
- File disimpan di **`~/portfolio-uploads`** (home akun hosting), di luar folder aplikasi. Hostinger membuat folder aplikasi baru setiap kali Redeploy, jadi file yang disimpan di dalam folder aplikasi akan hilang. Lokasi bisa diganti lewat `UPLOAD_DIR`.
- Cadangkan folder ini sesekali (File Manager → zip → download).

## 3. Firebase

Firebase Console → project **portfolio-rendy** → Authentication → Settings → **Authorized domains** → tambahkan `rendy-krisna.my.id` (dan `www.rendy-krisna.my.id` kalau dipakai). Tanpa ini, login Google di `/admin` ditolak.

## 4. Google (SEO dan indexing)

1. Buka [Google Search Console](https://search.google.com/search-console) → *Add property* → **URL prefix** `https://rendy-krisna.my.id/`.
2. Pilih verifikasi **HTML tag**. Salin nilai `content="..."` ke `GOOGLE_SITE_VERIFICATION` di `.env.production`, restart aplikasi, lalu klik *Verify*.
3. Menu **Sitemaps** → kirim `sitemap.xml`.
4. Menu **URL Inspection** → tempel `https://rendy-krisna.my.id/` → *Request indexing*. Ulangi untuk halaman project yang penting.

### Yang sudah disiapkan untuk SEO

- Judul, deskripsi, canonical, Open Graph dan Twitter card di setiap halaman. Halaman `/project/...` punya meta sendiri yang diisi server dari data Firestore.
- Data terstruktur JSON-LD: `Person` dan `WebSite` di semua halaman, `CreativeWork` di tiap project.
- HTML statis berisi ringkasan dan link ke semua project di dalam `#root`, untuk crawler yang tidak menjalankan JavaScript. React menggantinya saat halaman dimuat.
- `sitemap.xml` otomatis: project baru dari `/admin` langsung masuk (cache 1 jam).
- `robots.txt` mengizinkan semua halaman, kecuali `/admin` dan `/api/`.
- Halaman yang tidak ada dibalas 404 asli, jadi tidak ada *soft 404*.
- Gambar share 1200×630 (`/og-image.jpg`) dan favicon.
- Kompresi gzip, cache 1 tahun untuk file build, dan header keamanan dasar.

## Opsional

- `CANONICAL_REDIRECT=1` memaksa https dan domain utama dari server. Pakai hanya kalau hosting belum melakukannya; kalau sudah, nanti terjadi redirect berulang.
- Untuk mengubah domain, ganti `SITE_URL`. Semua canonical, sitemap, dan tag OG ikut berubah.
