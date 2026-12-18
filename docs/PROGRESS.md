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

## Tahap 6: Redesain Cloud (SELESAI)
- [x] Pembuatan `frontend/src/cloud/cloudTranslations.js` (`id` + `en`) mengikuti pola `dashboardTranslations.js` & `profileTranslations.js`, dengan sinkronisasi `sn-lang-change` & `storage`.
- [x] Perbaikan audit C1–C7:
  - C1: Build Vite bersih (`npm run build` lolos 0 error, ESLint 0 error).
  - C2: Ekstrak fungsi pembantu `uploadSingleFile(file)` agar `handleDrop` tidak memanggil `handleUpload` dengan event palsu (`e.target.value = ""` tetap di `handleUpload`).
  - C3: Kuota & batas file disesuaikan dengan backend Laravel (`Modules/Cloud/app/Http/Controllers/Api/CloudController.php`): kuota **20 GB** dibaca dari `res.data.storage` (jika tidak tersedia, hanya tampil total terpakai tanpa angka palsu) dan batas unggah **20 MB** (`max:20480`, PHP Laragon `2G`).
  - C4: Kembalikan aksesibilitas toolbar (`aria-label` cari, `role="group"` + `aria-label` filter, `aria-pressed`, baris ringkasan jumlah & ukuran file) dan keyboard access pada `dropZone` (`role="button"`, `tabIndex=0`, Enter/Space, tanpa `<button>` bersarang).
  - C5: Semua teks Cloud (header, kuota, dropZone, filter, empty state, modal, toast, dialog hapus, waktu relatif) lewat i18n `cloudTranslations.js`.
  - C6: Verifikasi class global `cloud-page` tidak dipakai di CSS/JS mana pun di `frontend/src`.
  - C7: Verifikasi `remixicon` (`^4.7.0`) terpasang di `package.json`, di-import di `src/main.jsx`, dan font ter-bundle ke `dist/assets/`.
  - C8: Smoke test server Vite dev (`HTTP 200`). Pemeriksaan console browser interaktif & alur backend nyata perlu tes manual pengguna.
- [x] Pembaruan `Cloud.module.css` sesuai token `tokens.css`: drop zone dashed 2px + state aktif drag, kartu kuota dengan progress bar (biru normal, coral >90%), grid file 4 kolom desktop / 3 kolom tablet / min 2 kolom di mobile (375px), ikon tipe berwarna (PDF coral, gambar mint, dokumen biru, spreadsheet mint-tua, audio/video violet hemat, lainnya netral), efek 3D pressed, tap target min 44px, fokus keyboard terlihat, animasi hemat (`transform`/`opacity`) & `prefers-reduced-motion`.
- [x] EmptyState menggunakan maskot `Noti` (`tidur` saat kosong, `bingung` saat hasil cari kosong) + komponen `Button`, `Card`, `ConfirmDialog`, dan `useToast`.
- [x] Semua handler lama dipertahankan utuh (upload, preview PDF/gambar/audio/video, rename, hapus lewat `ConfirmDialog`, filter, pencarian, `brokenThumbs`).

### Penyempurnaan Cloud (Thumbnail Asli & Fitur Pin)
- [x] **P1 Thumbnail asli:**
  - Gambar (`jpg/jpeg/png/webp/gif/bmp/svg`) menampilkan foto langsung via `resolveFileUrl` (`object-fit: cover`, `loading="lazy"`, `brokenThumbs` fallback ke ikon tipe). Badge tipe memakai latar putih solid & kontras tinggi (>= 4.5:1) agar terbaca di atas foto.
  - PDF merender halaman pertama lewat `PdfThumbnail.jsx` dengan `pdfjs-dist` (`dynamic import`, `IntersectionObserver`, batal saat unmount, skeleton tipis, worker `?url` Vite, fallback ikon PDF saat gagal/CORS). Dampak bundle: `0 kB` tambahan signifikan pada main bundle (`+0.05 kB`), lazy chunk `pdf-*.js` = `133.74 kB gzip`, worker `pdf.worker.min-*.mjs` = `1,271.91 kB` raw (~`371 kB gzip`, hanya diunduh saat PDF terlihat). Disetujui pengguna.
  - DOCX/XLSX/PPTX/audio/lainnya tetap memakai ikon tipe berwarna (tanpa pratinjau palsu).
- [x] **P2 Komponen pin:** Tombol pin pojok kanan atas thumbnail (`min 44px`, `ri-pushpin-line`/`ri-pushpin-fill`, `aria-label`, `aria-pressed`), seksi **Disematkan** di atas **Semua File** (tanpa duplikasi, disembunyikan bila kosong setelah filter/cari), stiker pin miring `-2.5deg` beraksen `sun-400`, animasi `transform`/`opacity` 200ms + `prefers-reduced-motion`, toast santai saat pin/lepas pin.
- [x] **P3 Penyimpanan pin:** Backend `Modules/Cloud` belum memiliki kolom/endpoint `pinned`/`is_pinned`. Dibuat hook `useCloudPins.js` memakai `localStorage` per user (`sn:cloud:pins:<userId>`) dengan `try/catch` dan pembersihan otomatis ID file yang sudah dihapus (tanpa migrasi/endpoint baru).
- [x] **P4 i18n & aksesibilitas:** Ditemukan penyebab tampilan campur bahasa — `Navbar.jsx` masih hardcode label navigasi Indonesia (`Kalender`, `Kolaborasi`, `Admin Panel`) sehingga saat `localStorage.lang === "en"`, Cloud sudah benar menampilkan Bahasa Inggris sedangkan Navbar tetap Indonesia. `Navbar.jsx` diperbaiki agar label navigasi & `aria-label` mengikuti `lang` dan mendengarkan `sn-lang-change`. Semua teks baru Cloud masuk ke `cloudTranslations.js` (`id` + `en`).
- **Utang teknis (untuk Fase B7):**
  - Pin saat ini hanya tersimpan di `localStorage` browser/perangkat (belum sinkron lintas perangkat via API backend).
  - Thumbnail asli dokumen Office (`DOCX/XLSX/PPTX`) butuh konversi di backend (Fase B7).

## Tahap 7: Redesain Kolaborasi (SELESAI)
- [x] Pembuatan `frontend/src/kolaborasi/collaborationTranslations.js` (`id` + `en`) dengan sinkronisasi `sn-lang-change` & `storage` (menggantikan teks Inggris hardcode `"Invite member via email..."` dll.).
- [x] Pembuatan `frontend/src/kolaborasi/Collaboration.module.css` sesuai `tokens.css` (menggantikan inline styles & `mainkolaborasi.css` pada `Collaboration.jsx`).
- [x] Redesain `Collaboration.jsx`:
  - Hero gamified dengan badge miring, judul **Baloo 2**, maskot `Noti` (`semangat`), tombol 3D **Buat Grup / Rapat**, serta quick-link **Google Meet** & **Zoom**.
  - Kartu **Join Input** (mendukung `Enter` maupun klik tombol **Gabung**, tetap membuka tautan `http/https` langsung atau `POST /kolaborasi/rooms/join`).
  - Layout 2 kolom desktop / 1 kolom mobile: kartu room 3D dengan kode grup + tombol salin kode (tanpa nested `<button>`), panel anggota grup (form undang email, chip role, hapus via `ConfirmDialog`), dan **Live Chat** dengan gelembung pesan (milik sendiri vs teman), empty state `Noti` (`bingung` / `senang`), dan composer `min 44px`.
  - Toast feedback (`useToast`) untuk aksi buat/gabung/salin kode/undang/hapus/kirim.
  - Aksesibilitas (`aria-label`, `aria-pressed`, `role="log"`, `aria-live="polite"`, `:focus-visible`, kontras >= 4.5:1) & `prefers-reduced-motion`.
  - Semua API/endpoint & logika lama dipertahankan utuh (tidak menyentuh Laravel).

## Tahap 8: Redesain Profil + Admin Panel (SELESAI)
- [x] **Profil (`Profile.jsx` & `Profile.module.css`):**
  - Penyelarasan ke font **Baloo 2** / **Plus Jakarta Sans** dan token `tokens.css`.
  - Penambahan maskot `Noti` (`senang`) pada header profil.
  - Kartu 3D (`border: 2px solid var(--line-strong)`, `shadow 0 4px 0`), ring avatar tebal, dan tombol 3D pressed (`.outlineBtn`, `.saveBtn`, min `44px`, `:active` turun `3px`).
  - Logika ubah nama, preferensi notifikasi `localStorage`, i18n `profileTranslations.js`, dan logout tidak disentuh.
- [x] **Admin Panel (`AdminDashboard.jsx` & `AdminDashboard.module.css`):**
  - Penyelarasan token `--ad-*` ke `tokens.css` (diterapkan otomatis ke 4 tab: Ringkasan, Pengguna, Konten, Log aktivitas).
  - Penambahan maskot `Noti` (`semangat`) di header, eyebrow badge miring `-1.5deg`, font **Baloo 2** / **Plus Jakarta Sans**, kartu/KPI/tabel 3D (`border: 2px`, `shadow 0 4px 0`), tab & tombol `min-height: 44px` dengan efek pressed 3D.
  - Logika, tab hash, endpoint `adminApi.js`, `OverviewTab`, `UsersTab`, `ContentTab`, `LogsTab`, dan `AdminConfirmDialog` tidak diubah.

### Perbaikan Thumbnail Gambar Asli & Kurangi Hover Cloud
- [x] **Diagnosis thumbnail PNG:** `Cloud.jsx` sudah benar merender `<img>` via URL publik `http://127.0.0.1:8000/storage/...` (`asset('storage/' . $file_path)`). Penyebab gambar tampil sebagai ikon adalah **symlink `public/storage` belum ada** (`php artisan storage:link` belum dijalankan) sehingga semua request `/storage/...` menghasilkan 404 → `brokenThumbs` fallback ikon.
- [x] Menjalankan `php artisan storage:link` → symlink `public/storage` tersambung ke `storage/app/public`, dan verifikasi `HEAD http://127.0.0.1:8000/storage/cloud_files/9/qFZ2SR1rW2h4LZq8yC4k2z9mwVMbVWcrN9H1F89Q.png` mengembalikan **`HTTP 200 (image/png)`**.
- [x] Menambahkan skeleton loading tipis berbasis `opacity` saat `<img>` memuat (`loadedThumbs` + fade `150ms`), tetap menjaga `object-fit: cover`, `loading="lazy"`, badge putih solid kiri atas, pin kanan atas, dan fallback `brokenThumbs`.
- [x] **Kurangi hover di `Cloud.module.css`:** Menghapus efek hover pada `.fileCard` dan `.dropZone`, menghapus `translateY`/`scale`/bayangan tambahan saat hover, dan membungkus sisa hover warna latar/border (`150ms`) pada tombol Unduh/edit/hapus/pin/filter/modal di dalam `@media (hover: hover)`. Efek `:active` (turun `3px`) dan `:focus-visible` dipertahankan.

### Perbaikan Seksi Fitur Kosong di Landing Page
- [x] **Akar masalah:** Komponen `Card.jsx` tidak meneruskan prop `ref` ke elemen `<div>`. Di `Home.jsx`, keempat kartu fitur memakai `<Card ref={...} />`, sehingga `scrollRefs.current[1..4]` tidak pernah berisi node DOM dan `IntersectionObserver` tidak pernah menambahkan class `.visible`. Karena `.featureCard` sebelumnya di-set default `opacity: 0` di `Home.module.css`, keempat kartu terkunci tak terlihat di semua ukuran layar (375/768/1280px).
- [x] **Perbaikan:**
  - `Card.jsx` sekarang meneruskan prop `ref` ke elemen `<div>`.
  - Animasi reveal di `Home.jsx` & `Home.module.css` diubah menjadi **progressive enhancement**: default terlihat (`opacity: 1; transform: none`), hanya menyembunyikan sementara (`.revealInit`) elemen di bawah lipatan layar saat `IntersectionObserver` tersedia & tidak `prefers-reduced-motion`, lalu langsung `unobserve` setelah muncul.
  - Grid fitur diberi ritme visual bervariasi: bento `7/5` & `5/7` dengan border atas berwarna & tag miring di desktop (`1280px`), `2 kolom` di tablet (`<=968px`), dan `1 kolom` rapi di mobile (`<=640px` / `375px`).
  - Semua teks Landing dipindahkan ke `frontend/src/dashboard/homeTranslations.js` (`id` + `en`, mendengarkan `sn-lang-change` & `storage`).

---
**LANGKAH BERIKUTNYA:**
Lanjut ke Tahap 9: Navbar + Footer global, 404 Page, & audit responsivitas akhir (tunggu "lanjut" dari pengguna).
