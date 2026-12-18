# Progress Smart Noted Redesign

## Tahap 0: Inisialisasi & Perencanaan (SEDANG BERJALAN)

### Status Repositori
- **Branch:** main
- **Kondisi:** Bersih, ada perubahan tidak ter-stage pada `package-lock.json`.
- **Commit Terakhir:** `6508e6c` - Tambah konfirmasi password di form register.

### Temuan Riset
1. **Frontend:** React + Vite, React Router v7, Axios.
2. **Styling:** CSS Modules, sudah ada `tokens.css` dan `design-system.css`.
3. **Struktur Auth:** Terpusat di `Home.jsx` menggunakan `AuthDrawer`.
4. **Ikon:** Menggunakan `remixicon` dan inline SVG.
5. **Backend:** Laravel 12, Sanctum, Laravel Modules (`Cloud`, `Kalender`, `Kolaborasi`).

### Rencana Kerja Tahap 0
- [x] Verifikasi status git dan log.
- [x] Pembacaan awal struktur project (Router, Auth, Services).
- [x] Finalisasi `src/styles/tokens.css` berdasarkan spesifikasi baru.
- [x] Persiapan komponen `Maskot` (Noti) SVG.
- [x] Pemetaan komponen global yang perlu dibuat/direfaktorisasi.

## Tahap 1: Tokens, Font, & Maskot (SELESAI)
- [x] Implementasi `tokens.css` dengan palette baru & 3D effects.
- [x] Integrasi font "Baloo 2" dan "Plus Jakarta Sans".
- [x] Komponen `Noti.jsx` (Maskot) dengan expressions.
- [x] Komponen global `Button.jsx` dan `Card.jsx` dengan gaya gamified.

### Keputusan Desain Penting
- Tetap menggunakan **CSS Modules** untuk konsistensi.
- Refaktorisasi `tokens.css` menjadi sumber kebenaran tunggal untuk warna dan radius.
- Tombol dan Kartu menggunakan efek "3D Pressed" dengan border 2px dan shadow tegas.

## Tahap 2: Redesain Landing Page (SELESAI)
- [x] Rombak total `Home.jsx` dan `Home.module.css`.
- [x] Integrasi maskot **Noti** dengan animasi mengambang.
- [x] Implementasi staggered entrance animation menggunakan `IntersectionObserver`.
- [x] Copywriting bahasa Indonesia yang santai dan spesifik (Gamified).
- [x] Layout responsif dengan organic blobs dan grid grid dot background.

## Tahap 3: Redesain Auth (Login/Register) (SELESAI)
- [x] Implementasi maskot **Noti** di bagian atas form auth.
- [x] Input field tinggi (52px) dengan ikon penanda (Mail, Lock, User).
- [x] Tombol submit dengan gaya 3D tegas (`submitContent` translateY).
- [x] Animasi **shake** pada field atau alert saat terjadi error.
- [x] Warna error menggunakan `coral-500` yang lebih ramah namun jelas.
- [x] Drawer menggunakan `backdrop-filter: blur` untuk efek kedalaman.

## Tahap 4: Redesain Dashboard (SELESAI)
- [x] Sapaan personal "Halo, {nama}!" dengan maskot Noti berekspresi senang.
- [x] 3 Kartu Ringkasan (Misi, Cloud, Kolaborasi) dengan palette warna Blue, Amber, dan Mint.
- [x] Implementasi **Empty State** yang ramah menggunakan Noti (tidur, bingung, semangat).
- [x] Integrasi komponen `Card` dan `Button` global.
- [x] Copywriting Indonesia yang hangat dan menyemangati mahasiswa.
- [x] Layout grid responsif yang rapi dan lapang.

## Tahap 5: Redesain Kalender (SELESAI)
- [x] Pembuatan `Calendar.module.css` dengan sel ukuran min 72px.
- [x] Indikator hari ini dengan lingkaran biru pada nomor tanggal.
- [x] Indikator prioritas berwarna (Coral, Sun, Mint) pada sel tanggal.
- [x] Panel samping untuk tambah/edit tugas yang interaktif.
- [x] Integrasi maskot Noti untuk empty state di kalender dan form.
- [x] Daftar alarm dan tugas terjadwal dengan kartu bergaris prioritas.
- [x] Verifikasi fitur: navigasi bulan, pilih tanggal, tambah, edit, dan hapus tugas.

---
**LANGKAH BERIKUTNYA:**
Lanjut ke Tahap 6: Cloud - Grid file dengan ikon berwarna, drag-drop area, dan progress bar kuota.
