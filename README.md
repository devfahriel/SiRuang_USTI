# SiRuang USTI — Sistem Informasi & Booking Ruang Kelas (PWA)

Aplikasi web **Progressive Web App (PWA)** responsif (*mobile-first*) untuk pemantauan ketersediaan ruang kelas secara *real-time*, pemesanan slot tanpa bentrok jadwal, *QR Check-in* dengan mekanisme *Auto-Release* 15 menit, serta panel kontrol sarana dan prasarana di **Universitas Sains dan Teknologi Indonesia (USTI)**.

Proyek ini dikembangkan untuk memenuhi Tugas Ujian Tengah Semester (UTS) Mata Kuliah **Grid and Cloud Computing** (Program Studi Teknologi Informasi) dengan arsitektur tipe data yang siap dimigrasikan ke **Supabase + Vercel** pada tahap UAS.

---

## Fitur Utama

1. **Autentikasi Terverifikasi & Session Guard**
   - Login menggunakan email resmi kampus (`@usti.ac.id`) dan kata sandi terverifikasi.
   - Sesi pengguna disimpan **hanya di memori aktif** (*in-memory*), bukan di `localStorage` — sehingga ketika tab/aplikasi ditutup, direfresh, atau dimuat ulang, pengguna wajib login kembali untuk mencegah celah akses (*session hijacking / role bypass*).
   - Email umum `@usti.ac.id` otomatis dibatasi pada peran `mahasiswa`.

2. **Beranda & Pemantauan Ruang Real-Time**
   - Ringkasan KPI: **Total Ruangan**, **Tersedia Saat Ini**, dan **Booking Aktif Saya**.
   - Indikator status warna: **Tersedia**, **Terpakai Kuliah**, **Menunggu Check-in**, **Aktif Digunakan**, **Dalam Perbaikan**, dan **Rusak**.
   - Filter interaktif berdasarkan nama/kode ruang, gedung (`Gedung A` / `Gedung B`), kapasitas minimal, fasilitas (`Proyektor`, `AC`, `Lab Komputer`, `Papan Tulis`, `Stopkontak`, `Wi-Fi`), serta sesi (`Siang 08.00–17.00` / `Malam 17.00–21.00 WIB`).
   - Modal detail ruangan dengan **Timeline Ketersediaan (08.00–21.00 WIB)**.

3. **Deteksi Bentrok Jadwal Otomatis (`checkConflict`)**
   - Validasi interval setengah terbuka `[start, end)` terhadap jadwal kuliah tetap harian dan pemesanan aktif lain.
   - Slot bersebelahan tepat di batas jam (misal `12.00–13.00` setelah `10.00–12.00`) diizinkan, sedangkan tumpang tindih (`11.30–12.30`), `jam selesai <= jam mulai`, dan ruangan berstatus **Rusak / Dalam Perbaikan** otomatis ditolak dengan saran jam kosong terdekat.

4. **Tiket Booking QR & Auto-Release 15 Menit (`autoReleaseExpiredBookings`)**
   - Penerbitan kode tiket unik dan QR SVG deterministik dengan batas waktu check-in 15 menit.
   - Tombol **Check-in Sekarang (Simulasi Scan QR)**, **Batalkan Booking**, serta **Simulasikan Lewat 15 Menit** untuk demonstrasi pelepasan ruangan otomatis (*anti-ghost booking*).

5. **Panel Manajemen & Kontrol Kondisi Ruang (Admin Sarpras)**
   - Ringkasan kondisi ruangan (**Siap Pakai**, **Perbaikan**, **Rusak**).
   - Kontrol kondisi tiap ruang (**Normal**, **Dalam Perbaikan**, **Rusak** dengan catatan teknis Sarpras yang langsung memblokir pemesanan oleh mahasiswa/dosen).
   - CRUD **Tambah**, **Edit**, dan **Hapus Ruangan** (dengan modal konfirmasi), daftar seluruh booking kampus, serta **Reset Data Demo**.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling & Ikon:** Tailwind CSS + Lucide React Icons
- **Tipografi:** Google Fonts (`Plus Jakarta Sans` & `Inter`)
- **PWA:** Web App Manifest (`public/manifest.json`), Service Worker (`public/sw.js`), serta ikon & favicon USTI
- **Penyimpanan Prototipe:** React Context + `localStorage` untuk data ruang & jadwal (`src/lib/storage.ts`), terpisah di `src/lib/` agar siap migrasi ke Supabase (PostgreSQL)

---

## Struktur Direktori

```text
siruang-usti/
├── public/
│   ├── manifest.json            # Konfigurasi PWA (standalone, tema #0F3D6E)
│   ├── sw.js                    # Service worker offline/cache
│   ├── favicon.png              # Favicon tab browser
│   ├── icons/                   # Ikon PWA (192x192 & 512x512)
│   └── images/logo-usti.png     # Logo resmi USTI
├── scripts/
│   └── run-tests.mjs            # Runner pengujian unit
├── src/
│   ├── app/                     # Next.js App Router (layout.tsx, page.tsx, globals.css)
│   ├── components/              # Komponen UI (Login, Dashboard, Cari Ruang, Booking, Admin)
│   ├── context/                 # State management & timer auto-release
│   └── lib/                     # Tipe data, seed data, checkConflict, autoRelease, storage
├── tests/
│   └── booking-utils.test.ts    # Unit test logika bentrok, status ruang, & auto-release
├── .env.example                 # Template environment variables untuk tahap UAS (Supabase)
├── LICENSE
└── package.json
```

---

## Cara Menjalankan di Lokal

1. **Clone repositori & masuk ke folder proyek:**
   ```bash
   git clone <url-repositori-anda>
   cd siruang-usti
   ```

2. **Install dependensi:**
   ```bash
   npm install
   ```

3. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka browser dan akses **`http://localhost:3000`** *(atau `npm run dev -- -p 3005` jika port 3000 sedang digunakan)*.

4. **Perintah Verifikasi (Typecheck, Unit Test, & Build Produksi):**
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

---

## Akun Pengujian Bawaan (`src/lib/seed.ts`)

| Peran | Email Kampus | Kata Sandi |
| :--- | :--- | :--- |
| **Mahasiswa Reguler** | `andi.pratama@usti.ac.id` | `245520` |
| **Dosen USTI** | `junadhi@usti.ac.id` | `101508` |
| **Admin Sarpras** | `sarpras@usti.ac.id` | `091226` |

> **Catatan:** Seluruh email lain berakhiran `@usti.ac.id` dapat masuk sebagai akun **Mahasiswa** dengan kata sandi minimal 6 karakter.

---

## Rencana Pengembangan Cloud (Tahap UAS)

- **Hosting & CI/CD:** Deployment otomatis dari GitHub ke **Vercel** melalui HTTPS.
- **Database & Autentikasi:** Migrasi `src/lib/storage.ts` ke **Supabase (PostgreSQL + Supabase Auth)** dengan *Row Level Security (RLS)* per peran.
- **Server-side Cron:** Menjalankan `autoReleaseExpiredBookings()` secara periodik di server melalui **Vercel Cron** atau **Supabase `pg_cron`**.
