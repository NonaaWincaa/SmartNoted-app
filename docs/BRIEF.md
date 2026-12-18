# BRIEF REDESAIN SMART NOTED

## Tujuan
Redesain UI Smart Noted menjadi Gamified UI "Ruang Belajar yang Seru" untuk mahasiswa Indonesia; hangat, jenaka, rapi, TIDAK terlihat seperti template/AI.

## Aturan Mutlak
- **Fase A (UI Fokus):** Hanya UI/layout/styling/animasi. JANGAN ubah logika, routing, API, state, validasi, auth, atau Laravel.
- **Kompatibilitas:** Fitur lama tidak boleh rusak (Login, Register, Dashboard, Kalender, Cloud, Kolaborasi, Admin).
- **i18n:** Semua teks lewat i18n (default Indonesia), tanpa teks Inggris hardcode.
- **Surgical Edit:** Hemat token, jangan baca/tulis file besar sekaligus.

## Gaya Desain (Gamified UI)
- **Maskot Noti:** SVG dengan ekspresi (senang, semangat, bingung, tidur) di empty state, toast, loading, 404.
- **Copywriting:** Santai & spesifik khas mahasiswa Indonesia.
- **Visual:**
  - Biru 60%, Netral 30%, Aksen 10%.
  - Hindari: Gradasi ungu-pink berlebihan, glassmorphism berlebih, emoji sebagai ikon.
  - Tambahkan: Sentuhan buatan tangan (blob organik, stiker miring 2-3°), tekstur titik/kertas.
- **Token (Palette):**
  - Blue-600: #1D4ED8 | Blue-500: #3B6BF0 | Blue-100: #E3EBFF
  - Navy-900: #0F1E5C | Navy-800: #14235F
  - Sun-400: #F5A524 | Mint-500: #12B886 | Coral-500: #FF6B57
  - BG: #EEF3FF | Surface: #FFF | Line: #DDE5F5 | Muted: #4A5A8A
- **Typography:** Judul "Baloo 2", Isi "Plus Jakarta Sans".
- **Efek 3D:** Border 2px + shadow 0 4px 0, :active turun 3px.

## Komponen Utama
- PageContainer (1120px), Navbar, Button, Card, Badge, ProgressBar, StatTile, EmptyState (Noti), Toast, Modal, Skeleton, Avatar, Footer.

## Rencana Fase A
1. **Tahap 1-4:** Tokens, Noti, Button, Card, Landing, Auth, Dashboard (Selesai).
2. **Tahap 5:** Kalender (Audit & Selesaikan).
3. **Tahap 6:** Cloud (Grid file, Drag-drop, Kuota).
4. **Tahap 7:** Kolaborasi (Room cards, Chat, Join input).
5. **Tahap 8:** Profil + Admin Panel.
6. **Tahap 9:** Navbar + Footer global, 404 Page, Responsivitas.

## Rencana Fase B (Backend + Frontend)
- B1 Catatan, B2 Tugas lengkap, B3 Notifikasi, B4 Reset password, B5 Global Search, B6 Pengingat, B7 Cloud Lanjutan, B8 Kolaborasi Lanjutan, B9 Profil Lanjutan, B10 Dark Mode, B11 Onboarding, B12 Error Boundary, B13 Keamanan, B14 Test.
