<div align="center">
  <img src="./public/logo.png" alt="Logo Golek-In" width="96" height="96" />
  <h1>Golek-In</h1>
  <p><em>"Ilang digolek i, Nemu di balekne."</em></p>
  <p>
    Aplikasi web <strong>Lost &amp; Found</strong> berbasis Next.js dan Supabase untuk memudahkan pelaporan, pencarian, dan pencocokan barang hilang maupun temuan di lingkungan kampus.
  </p>

  <p>
    <a href="https://golek-in.vercel.app/" target="_blank">
      <img src="https://img.shields.io/badge/Live_Demo-golek--in.vercel.app-2563EB?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
    <img src="https://img.shields.io/badge/Next.js-App_Router-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-Responsive-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Supabase-PostgreSQL_%26_Auth-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  </p>
</div>

---

## ✨ Tentang Proyek

**Golek-In** hadir untuk mengatasi masalah informasi barang hilang dan temuan di kampus yang sering tersebar tidak terpusat. Dirancang dengan pendekatan **mobile-first** yang tetap optimal di layar desktop, Golek-In membantu civitas akademika melaporkan barang dengan cepat, menemukan kecocokan secara semi-otomatis, dan langsung terhubung melalui WhatsApp.

🔗 **Akses Aplikasi:** [https://golek-in.vercel.app/](https://golek-in.vercel.app/)

---

## 🚀 Fitur Utama

- 🔐 **Login Google & Onboarding Cepat**
  - Masuk instan menggunakan akun Google tanpa perlu registrasi password manual.
  - Pengguna baru diarahkan melengkapi nomor WhatsApp (otomatis dinormalisasi dari `08xxx` ke `628xxx`) serta NIM (opsional).
- 🔍 **Pencarian, Filter & Pencocokan Semi-Otomatis**
  - Pencarian real-time dengan *debounce* pada nama barang, lokasi, dan deskripsi.
  - Filter cepat **Barang Hilang** / **Barang Temuan** serta 6 kategori umum (*Elektronik, Dompet/Tas, Kartu/Identitas, Kunci, Aksesoris, Lainnya*).
  - Bagian **"Mungkin ini yang kamu cari?"** yang otomatis merekomendasikan laporan berkebalikan (*Hilang* ↔ *Temuan*) dengan kategori atau kata kunci yang relevan.
- 📝 **Form Laporan Responsif & Intuitif**
  - Pembeda visual yang jelas antara laporan **Kehilangan Barang** (aksen merah) dan **Menemukan Barang** (aksen biru).
  - Unggah foto barang ke Supabase Storage (maks. 2MB). Khusus laporan kehilangan, foto bersifat opsional dan otomatis digantikan *placeholder* ikon kategori jika kosong.
- 💬 **Detail Barang & Tombol WhatsApp Cerdas**
  - Tombol **Hubungi via WhatsApp** otomatis menyusun pesan pembuka sesuai nama barang dan jenis laporan.
  - Tombol otomatis dinonaktifkan saat barang berstatus **Sudah Kembali**, dan berganti menjadi pintasan kelola laporan jika melihat postingan sendiri.
- 👤 **Profil & Manajemen Riwayat**
  - Pembaruan informasi kontak (WhatsApp & NIM).
  - Kelola laporan sendiri dengan aksi **Tandai Sudah Kembali** atau **Hapus Permanen** (sekaligus menghapus file foto terkait di Storage).

---

## 🔒 Security Highlights

Keamanan menjadi bagian utama dalam pengembangan Golek-In:

- 🛡️ **Row Level Security (RLS):** Seluruh tabel (`profiles`, `reports`) dan bucket Storage (`item-images`) dilindungi RLS. Pengguna hanya dapat mengubah atau menghapus data serta file di folder miliknya sendiri (`auth.uid() = user_id`).
- 🔑 **Verifikasi Sesi Server-Side & Anti-IDOR:** Middleware dan seluruh Server Actions memverifikasi sesi menggunakan `supabase.auth.getUser()` (bukan `getSession()`) serta validasi UUID dan kepemilikan ganda.
- 🧱 **HTTP Security Headers:** Dilengkapi `Content-Security-Policy (CSP)`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, dan `Permissions-Policy`.
- 🧼 **Proteksi Upload & Anti-Spam:** Validasi skema ketat menggunakan **Zod** (hanya menerima `.jpg`, `.png`, `.webp` maks. 2MB untuk mencegah XSS), sanitasi query pencarian, anti-*Open Redirect*, serta batas maksimal laporan aktif per pengguna.
- 🙈 **Minimisasi Eksposur Kontak:** Nomor WhatsApp tidak pernah dikirim ke feed publik dan hanya dirender pada tombol aksi bagi pengguna terautentikasi saat laporan masih aktif.

---

## 🛠️ Tech Stack

| Kategori | Teknologi |
| :--- | :--- |
| **Framework** | Next.js (App Router) & React |
| **Bahasa** | TypeScript |
| **Styling & Ikon** | Tailwind CSS, Lucide React |
| **Backend & Database** | Supabase (PostgreSQL, Google OAuth, Storage) |
| **Validasi** | Zod |
| **Deployment** | Vercel |

---

## ⚡ Menjalankan Secara Lokal

### Prasyarat
- **Node.js** versi 18 atau 20 LTS
- **Git**

### Langkah Instalasi

1. **Clone repositori**
   ```bash
   git clone https://github.com/LanggamXD/Golek-In.git
   cd Golek-In
   ```

2. **Install dependensi**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variables**
   Salin file `.env.example` menjadi `.env.local`, lalu isi kredensial Supabase:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. **Jalankan server development**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## 👥 Tim Pengembang

Proyek ini dikembangkan untuk memenuhi tugas mata kuliah **Teknologi Informasi** oleh **Kelompok 5**:

- **Annisa El Qonita**
- **Fayruz Izdihar Ilham**
- **Langgam Rama Pratama**
- **Najwa Indi Kartini**
- **Wahyu Widiantara**
---
*TRPL - Politeknik Negeri Banyuwangi (2026)*
