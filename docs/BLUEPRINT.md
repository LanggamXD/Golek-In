# Golek-In — Project Blueprint

## 1. Ringkasan Produk
- **Nama:** Golek-In (*Ilang digolek i, Nemu di balekne*)
- **Tujuan:** Aplikasi web *Lost & Found* untuk melaporkan dan mencari barang hilang/temuan di lingkungan kampus.
- **Target Deploy:** Production di Vercel.
- **Pendekatan:** *Mobile-first responsive web app* (375px–1440px) dengan gaya *Modern Clean Minimalist* dan warna utama biru (`#2563EB`).

## 2. Tech Stack
- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS
- **Typography:** Plus Jakarta Sans (display/headings/labels) & Inter (body/metadata)
- **Backend & Storage:** Supabase (PostgreSQL, Google OAuth, Storage bucket `item-images`)
- **Validasi:** Zod (client & server)

## 3. Skema Data & Keamanan
- **`profiles`**: `id` (uuid, PK -> `auth.users.id`), `full_name` (text), `avatar_url` (text), `whatsapp` (text, wajib saat onboarding, dinormalisasi `08xxx` -> `628xxx`), `nim` (text, opsional), `created_at` (timestamptz).
- **`reports`**: `id` (uuid, PK), `user_id` (uuid, FK -> `profiles.id`), `type` (`'lost' | 'found'`), `title` (text), `category` (`'Elektronik' | 'Dompet/Tas' | 'Kartu/Identitas' | 'Kunci' | 'Aksesoris' | 'Lainnya'`), `location` (text, bebas ketik), `event_date` (timestamptz), `description` (text), `image_url` (text, nullable untuk `'lost'`), `status` (`'active' | 'resolved'`), `created_at` (timestamptz).
- **Storage (`item-images`)**: Public read, authenticated upload (`.jpg`, `.jpeg`, `.png`, `.webp`, maks. 2MB, terstruktur per `user_id`).
- **Aturan Keamanan:**
  - Semua halaman diwajibkan login (verifikasi sesi via `getUser()` di middleware/server).
  - User yang belum mengisi `whatsapp` diarahkan ke `/onboarding`.
  - RLS aktif: `SELECT` untuk user terautentikasi; `INSERT`/`UPDATE`/`DELETE` hanya untuk pemilik (`auth.uid() = user_id`).

## 4. Rute & Fitur Utama
- `/login`: Login Google saja (tanpa form email/password).
- `/onboarding`: Lengkapi nomor WA (wajib) & NIM (opsional).
- `/`: Search bar (debounce + sanitasi), filter tipe (*Barang Hilang* / *Barang Temuan*), filter 6 kategori, *section* pencocokan semi-otomatis (*"Mungkin ini yang kamu cari?"*), dan feed laporan terbaru.
- `/report/new`: Form laporan *Kehilangan Barang* / *Menemukan Barang* (foto opsional dengan *placeholder* ikon kategori khusus kehilangan).
- `/item/[id]`: Detail barang + info pelapor + tombol WhatsApp cerdas (pesan otomatis, nonaktif jika `'resolved'`, atau ganti ke tombol kelola di profil jika milik sendiri).
- `/profile`: Edit WA/NIM, tombol *Keluar*, dan riwayat laporan dengan aksi *Tandai Sudah Kembali* serta *Hapus* (termasuk hapus file di Storage; tanpa fitur edit postingan).

## 5. Referensi Desain & Aset
- Sistem desain: `docs/design-system.md` (dari ekspor Stitch)
- Mockup / HTML referensi: `docs/stitch/` (`code.html` s.d. `code (5).html`)