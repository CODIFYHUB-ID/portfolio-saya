# API & Admin Portfolio (Express + Firestore)

- `GET /api/projects`: daftar project untuk halaman utama (publik, di-cache CDN 60 detik).
- `POST /api/projects`, `PUT /api/projects/:id`, `DELETE /api/projects/:id`: khusus admin.
- Halaman admin: `/admin` (login Google, hanya email di `ADMIN_EMAILS`).

## Setup sekali

1. **Service account Firebase:** buka Firebase Console → project `portfolio-rendy` → Project settings → Service accounts → *Generate new private key*.
2. Salin `.env.example` menjadi `.env`, lalu isi:
   - `ADMIN_EMAILS`: email Google kamu.
   - `FIREBASE_SERVICE_ACCOUNT`: isi file JSON tadi dalam satu baris (atau base64-nya).
   - `VITE_FIREBASE_API_KEY` dan `VITE_FIREBASE_APP_ID`: dari Web app di project `portfolio-rendy` (untuk login Google di /admin).
3. Pastikan **Google** aktif di Firebase Console → Authentication → Sign-in method, dan domain situs (mis. `rendy-krisna.my.id`) ada di *Authorized domains*.
4. Isi Firestore dengan project yang sudah ada: `npm run seed`.
5. Di Vercel → Project Settings → Environment Variables, isi `ADMIN_EMAILS` dan `FIREBASE_SERVICE_ACCOUNT` yang sama, lalu deploy ulang.

File `.env` dan JSON service account **jangan di-commit**. `.env` sudah ada di `.gitignore`.

## Jalankan lokal

```bash
npm run dev:api:local   # API tanpa Firebase (data di memori) + tombol "Login dev"
npm run dev             # Vite di http://localhost:5173, /api diteruskan ke port 3001
```

Untuk mencoba dengan Firestore asli, ganti perintah pertama dengan `npm run dev:api` (memakai `.env`).

## Gambar project

Kolom gambar menerima URL `https://…` atau path di folder `public`, misalnya `/images/portfolio2.webp`.
Upload langsung belum ada, karena Firebase Storage untuk project baru butuh paket Blaze.

## Dashboard pengunjung

- Situs mengirim `POST /api/track` saat halaman dibuka dan saat tombol diklik (Download CV, Visit/Source project, Hire Me, login chat).
- Data disimpan per hari di koleksi Firestore `stats_daily` (WIB). Tidak ada cookie dan tidak ada IP yang disimpan; pengunjung unik dihitung per browser per hari lewat `localStorage`.
- Browser dengan "Do Not Track" dan bot tidak dihitung. Ada batas 60 request/menit per IP.
- Dilihat di `/admin` → Dashboard (rentang 7/30/90 hari, dibandingkan dengan periode sebelumnya).
- Mode lokal (`dev:api:local`) menampilkan **data contoh** supaya dashboard bisa dicoba. Di `npm run dev`, `/admin?devlogin` langsung masuk tanpa login.
