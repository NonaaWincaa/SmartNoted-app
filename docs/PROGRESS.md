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

## Tahap 9: Navbar, Footer Global, 404, & Audit Responsivitas (SELESAI)
- [x] **Audit 5 file setengah jadi:** `Footer.jsx`, `Footer.module.css`, `Navbar.module.css`, `NotFound.jsx`, dan `NotFound.module.css` (untracked) sudah lolos `npm run build` awal dan tidak mengubah logika/routing/API/auth.
- [x] **Navbar global (`Navbar.jsx` & `Navbar.module.css`):**
  - Item aktif desktop memakai pill `blue-100` (`#E3EBFF`) + teks `blue-600` + garis kuning `sun-400` (`4px`) di bawah.
  - Badge notifikasi memakai `coral-500` dengan teks `navy-900` (kontras `5.51:1`, lolos WCAG AA 4.5:1) + border putih `2px`.
  - Tombol bahasa, notifikasi, profil, dan item dropdown punya `aria-label`, tap target min `44px`, dan `:focus-visible` (`sun-400`).
  - Mobile (`<= 767px`): bottom navigation **4 tab** (`Dashboard`, `Kalender`, `Cloud`, `Kolaborasi`) dengan ikon `ri-*` + label, indikator aktif `blue-100` + garis `sun-400`, aman `env(safe-area-inset-bottom)`, dan padding bawah pada `.app .main-content` (`80px`) & `.app footer` (`92px`) di `index.css`.
  - Navbar atas mobile disederhanakan menjadi logo, bahasa, notifikasi, dan profil (tombol hamburger hanya muncul untuk role `admin` agar akses `/admin` tetap terjaga di mobile).
  - Semua `:hover` dibungkus `@media (hover: hover)` tanpa `translate`/`scale`/blur berlebihan; `prefers-reduced-motion` diperluas ke `.bottomNavLink`.
- [x] **Footer global (`Footer.jsx` & `Footer.module.css`):**
  - Semua teks sudah lewat i18n (`id` + `en`) dengan sinkronisasi `sn-lang-change` & `storage`.
  - Kontras di atas `navy-900` (`#0F1E5C`): putih `15.4:1`, `blue-100` `12.8:1`, `sun-400` hover `7.5:1`.
  - Fokus keyboard terlihat (`sun-400`), `:hover` di `@media (hover: hover)`, tap target tautan `min-height: 44px` di mobile, kolom menumpuk rapi 1 kolom di `375px`.
  - Landing `Home.jsx` berada di luar `MainLayout` dan hanya merender `<Footer variant="publik" />` satu kali (tidak ada footer ganda).
- [x] **Halaman 404 (`NotFound.jsx` & `NotFound.module.css`):**
  - Maskot `Noti` berekspresi `bingung`, badge miring `-3deg`, copywriting santai lewat i18n (`id` + `en`), memakai `Button` global dengan `useNavigate` (menghindari nested `<a><button>`), tombol penuh lebar & `min-height: 44px` di mobile.
  - Route catch-all `<Route path="*" element={<NotFound />} />` sudah terdaftar di `App.jsx` baris 93 tanpa perlu menyentuh `App.jsx`.
- [x] **Audit & perbaikan responsivitas (375/768/1280px):**
  - `index.css`: `.calendar-right-pane` `min-width: 360px` dipindah ke `@media (min-width: 768px)` agar tidak overflow di 375px; tambah ruang bawah untuk bottom nav mobile.
  - `Calendar.module.css`: tambah breakpoint `@media (max-width: 640px)` (padding lebih lega, grid `gap: 4px`, `.cell` `min-width: 0; min-height: 52px`, `.formRow` & `.taskGrid` 1 kolom, `.iconBtn` `44x44px`, hover di `@media (hover: hover)`).
  - `Home.module.css`: rapikan padding header/hero & tap target `.loginBtn` (`min-height: 44px`) di `<= 640px`.
  - `Dashboard.module.css`: rapikan padding/ukuran judul di `<= 640px` & `.actionBtn` `min-height: 44px`.
  - `Auth.module.css`: padding drawer `28px 20px` di `<= 480px`, `.switchBtn` `min-height: 44px`, hover di `@media (hover: hover)`.
- [x] **Verifikasi:** `npm run build` lolos (0 error, `917ms`), ESLint bersih pada `Navbar.jsx`, `Footer.jsx`, dan `NotFound.jsx` (0 error/warning), smoke test Vite dev server `HTTP 200`.
- **Utang teknis (untuk Fase B):**
  - Pemeriksaan console browser interaktif & uji end-to-end dengan backend nyata (login, register, tugas kalender, upload Cloud, room/chat, admin) masih perlu tes manual pengguna.
  - ~~`Noti.jsx` memiliki `aria-label` berbahasa Indonesia~~ *(selesai — sudah i18n `id` + `en` + `decorative`).*
  - `Dashboard.module.css` `.globalError` memakai teks `coral-500` di atas `#FFF0EE` (kontras bisa dipertegas di Fase B).
  - `Admin` mobile saat ini masih memakai tombol hamburger untuk menjangkau `/admin` karena bottom nav dikunci 4 tab utama.
  - `Button.module.css` masih memiliki hover `translateY` global di luar `@media (hover: hover)`.
  - Pin Cloud hanya di `localStorage` dan thumbnail Office butuh backend (Fase B7).

### Penyempurnaan Maskot Noti (Wajah, Tangan, & Animasi)
- [x] **Wajah & proporsi (`Noti.jsx`):** Kacamata dirapikan menjadi `rounded-square` simetris (`rx="10"`) dengan jembatan & gagang samping rapi serta kilau kaca halus; pupil gelap tegas dengan highlight putih; pipi blush coral tipis untuk `senang` & `semangat`; senyum lebih lebar saat `senang`.
- [x] **Animasi (`Noti.module.css`, hanya `transform`/`opacity`):** Kedip tidak seragam (siklus `8.8s`, 2 kedip cepat `scaleY(0.1)`), melayang halus (`3.6s`), pupil bergerak kiri-kanan pelan (`6.4s`), senyum membesar berkala (`1 -> 1.06`), serta dua tangan bulat kecil (disembunyikan pada `size < 64px` seperti ikon watermark di kartu fitur Landing) dengan tangan kanan melambai (`-15deg` ke `25deg`, ulang tiap `4.2s`) dan tangan kiri bergoyang lembut.
- [x] **Ekspresi lain:** `tidur` (mata terpejam tanpa kedip + `z`/`Z` naik pelan), `bingung` (alis miring + tanda `?` kecil melayang), `semangat` (mata `^ ^` + melompat lebih ceria).
- [x] **Interaksi & aksesibilitas:** Klik/tap membuat Noti melompat (`-10px`, `320ms`) dan melambai sekali bila tidak berada di dalam `<button>`/`<a>`, tanpa efek hover, menghormati `prefers-reduced-motion: reduce`, dan `role="img"` + `aria-label` i18n (`id` + `en`).
- [x] **Verifikasi:** `npm run build` lolos (0 error, `908ms`), ESLint `Noti.jsx` bersih, smoke test Vite dev `HTTP 200`.

### Polesan Final Fase A (i18n, Layout, Tipografi, & Latar Per Halaman)
- [x] **1. Bahasa konsisten (commit `3f6c866` — `"i18n: bahasa konsisten"`):**
  - Hook tunggal [useLang.js](file:///C:/laragon/www/SmartNoted-app/frontend/src/hooks/useLang.js) membaca `getInitialLang()`, mendengar `sn-lang-change` & `storage`, dan menyinkronkan `document.documentElement.lang` (default `id`).
  - Memperbaiki `Dashboard.jsx` (sebelumnya tidak mendengar `sn-lang-change`).
  - Membuat kamus lengkap `id` + `en`: [calendarTranslations.js](file:///C:/laragon/www/SmartNoted-app/frontend/src/kalender/calendarTranslations.js) (format tanggal tampilan dilokalisasi tanpa mengubah key `id-ID` yang dikirim ke backend), [authTranslations.js](file:///C:/laragon/www/SmartNoted-app/frontend/src/auth/authTranslations.js) (`Login`, `Register`, `AuthShell`).
  - Menyatukan i18n komponen global (`ConfirmDialog`, `Toast`, `LoadingSpinner`, `ErrorBoundary`, `App.jsx` Suspense fallback) serta shell `AdminDashboard.jsx`.
  - Menyelaraskan istilah judul halaman dengan Navbar: `Kalender/Calendar`, `Cloud`, `Kolaborasi/Collaboration`, `Panel Admin/Admin Panel`.
- [x] **2. Data janggal & detail layout (commit `9178544` — `"UI: perbaikan layout & data janggal"`):**
  - `Collaboration.jsx`: menyamakan perhitungan anggota dengan `Dashboard.jsx` lewat `getRoomMemberCount(room)` (mengikutsertakan pembuat room jika belum masuk array `members`).
  - Investigasi chat **Rara Azizah / Arief Rahmadan**: **tidak ditemukan** di source code frontend maupun `Modules/` → dipastikan berasal dari database backend (tidak dihapus/diubah sesuai aturan Fase A).
  - `Calendar.module.css`: judul rata kiri, `padding-top: 8px` pada `.navContainer` agar tombol `Prev`/`Next` tidak terpotong, placeholder panel kanan diperkecil/dirapikan.
  - `Profile.jsx` & `Profile.module.css`: mengganti avatar DiceBear eksternal menjadi avatar inisial flat (lingkaran warna `--page-accent`, ring putih + shadow 3D).
  - `Button.module.css` & `Collaboration.jsx`: tombol `Join` nonaktif saat `meetingCode.trim()` kosong dengan style disabled yang jelas (`--line`, teks `--muted`, `cursor: not-allowed`, tanpa hover lift); `:hover` dibungkus `@media (hover: hover)`.
  - `Auth.module.css`: tambah ruang atas di `.drawer` dan `.notiHeader` (`overflow: visible`) agar Noti di drawer Register tidak terpotong.
  - `index.css`: `.main-content` flex kolom dengan `.main-content > * { width: 100%; flex: 1 0 auto; }` agar footer menempel bawah secara rapi.
- [x] **3. Ukuran teks & kontainer (commit `6405ca9` — `"UI: ukuran teks & kontainer"`):**
  - Base `body` `font-size: 15px; line-height: 1.5` di `tokens.css`.
  - Semua ukuran fungsional `< 12px` dinaikkan minimal `12px` / `0.75rem` (`AdminDashboard`, `Cloud`, `Collaboration`, `Navbar`).
  - `Profile.module.css` diperbaiki dari token tak terdefinisi `--sn-container-max` ke `--container-max` (`1120px`), `AdminDashboard.module.css` diseragamkan ke `1120px`, padding mobile diseragamkan `16px`.
- [x] **4. Latar & aksen per halaman (commit `4b2e385` — `"UI: latar dan aksen per halaman"`):**
  - Token baru di `tokens.css`: `--bg-dashboard`, `--bg-calendar` (+ blob `#FFE9E4`), `--bg-cloud`, `--bg-collab`, `--bg-profile`, `--bg-admin`, serta `[data-page="..."]` yang menyetel `--page-bg`, `--page-accent`, `--page-accent-soft`, dan placeholder mode gelap Fase B10.
  - Komponen [PageBackground.jsx](file:///C:/laragon/www/SmartNoted-app/frontend/src/components/PageBackground.jsx) + [PageBackground.module.css](file:///C:/laragon/www/SmartNoted-app/frontend/src/components/PageBackground.module.css) (`aria-hidden`, `pointer-events: none`, pola titik tipis, 3 blob organik lembut, 2 ikon watermark RemixIcon, mati saat `prefers-reduced-motion`).
  - Header band lembut `--page-accent-soft` di Dashboard, Kalender, Cloud, Kolaborasi, dan Profil.
- [x] **Verifikasi:** `npm run build` lolos (0 error, `969ms`), smoke test Vite dev `HTTP 200`, file baru bersih ESLint (0 error/warning).
- **Utang teknis (untuk Fase B):**
  - Sub-tab dalam `AdminDashboard` (`OverviewTab`, `UsersTab`, `ContentTab`, `LogsTab`) masih berbahasa Indonesia (perlu kamus i18n penuh di Fase B).
  - Pre-existing ESLint notices di file lama (`AuthShell.jsx` refs, unused `React`/`useRef`/`Card` imports di `LoadingSpinner`, `Toast`, `Dashboard`, `Calendar`, `react-refresh` di `Toast`, `exhaustive-deps` di `Collaboration`).
  - `AdminDashboard` header band belum memakai `--page-accent-soft` (masih `--ad-surface`).
  - `Noti` di kartu fitur Landing (`size=60`) masih punya animasi watermark di `Home.module.css`.
  - Pemeriksaan visual & interaksi end-to-end (375/768/1280px, zoom 100%, ganti bahasa di semua halaman, CRUD backend nyata) perlu tes manual pengguna.

### Polesan Panel Admin (i18n Penuh, Tab Pill, & Konsistensi Fase A)
- [x] **i18n penuh (`id` + `en`):** Membuat kamus [adminTranslations.js](file:///C:/laragon/www/SmartNoted-app/frontend/src/admin/adminTranslations.js) dan memperbarui `adminApi.js`, `AdminDashboard.jsx`, `OverviewTab.jsx`, `UsersTab.jsx`, `ContentTab.jsx`, `LogsTab.jsx`, `AdminConfirmDialog.jsx`, serta `AdminPagination.jsx` agar mengikuti `useLang()` tanpa teks campur. Key tab/hash (`#ringkasan`, `#pengguna`, `#konten`, `#log`), filter, subtab, dan payload backend tidak diubah. Label modul (`Kalender/Calendar`, `Cloud`, `Kolaborasi/Collaboration`) disamakan dengan Navbar.
- [x] **Tab Pill:** Mengubah navigasi tab menjadi pill 3D tanpa tombol panah scroll (scrollbar disembunyikan, scroll horizontal aman di mobile, tab aktif otomatis `scrollIntoView` dan memakai `--page-accent` `navy-800` `#14235F` dengan teks putih). Badge angka pada Ringkasan hanya tampil jika `attentionCount > 0` dan memiliki `aria-label`.
- [x] **Tab Pengguna:** Kolom Peran hanya badge; kolom Tindakan berisi dropdown dengan label jelas `"Ubah peran"` / `"Change role"` (`aria-label`) + tombol Hapus (`44px`) yang tetap lewat `AdminConfirmDialog`. Baris akun sendiri diberi badge `"Akun kamu"` / `"Your account"`, latar lembut, serta kontrol nonaktif (`disabled` + tooltip). Deteksi status aktif/belum pernah tidak lagi bergantung pada teks bahasa (`isRecentlyActive` / `!user.last_active_at`).
- [x] **Tab Ringkasan:** `.twoColGrid` diubah ke `align-items: start` agar tinggi kartu "Perlu ditindaklanjuti" mengikuti isi, ditambah empty state `Noti` ringkas (`senang`/`tidur`) saat kosong.
- [x] **Tab Konten & Log:** Ukuran teks isi tabel `14px`, header `12px` uppercase, padding lebih lega (`16px 20px`), tombol lihat (ikon mata) punya `aria-label` dan tap target `44x44px`, empty state `Noti` (`bingung`/`tidur`), ruang rapi pada tabel log 1 baris (`.logsTableWrap`), serta perbaikan selektor mobile `.userCell` / `.primaryCell` agar bekerja di `id` maupun `en`.
- [x] **Konsistensi Visual & Aksesibilitas:** Latar transparan di atas `PageBackground` (`--bg-admin` `#F1F4FB`), header band `--page-accent-soft` (`#E1E7F5`), aksen `--page-accent` (`navy-800`), font judul kartu `Baloo 2`, semua `:hover` dibungkus `@media (hover: hover)` tanpa `translate`/`scale`, serta rasio kontras semua pasangan warna terverifikasi `>= 5.30:1`.
- [x] **Temuan Data & Keamanan (hanya laporan, backend tidak diubah):**
  - (a) *Pengguna aktif* dihitung backend (`AdminMetrics::getOverview`) dari `COUNT(DISTINCT personal_access_tokens.tokenable_id)` dengan `last_used_at` dalam 7 hari terakhir dibandingkan `User::count()`.
  - (b) *Akun admin Vanes "Belum pernah" aktif* berasal dari `MAX(personal_access_tokens.last_used_at)` yang bernilai `NULL` jika token belum pernah dipakai pada request API ber-Bearer token (atau akun di-seed/login tanpa aktivitas token).
  - (c) *"+10 dibanding minggu lalu"* dihitung asli dari SQL (`newUsersCount - prevUsersCount`), bukan hardcode/dummy frontend.
  - (d) *Keamanan route API admin:* seluruh route `/api/admin/*` di `routes/api.php` sudah dilindungi `auth:sanctum` dan middleware `EnsureUserIsAdmin` (403 jika `role !== 'admin'`).
- [x] **Verifikasi:** `npm run build` lolos (0 error, `838ms`), ESLint `src/admin/*.js src/admin/*.jsx` bersih (0 error/warning), pengecekan kontras warna lolos (`>= 5.30:1`).
- **Perlu tes manual:** Pemeriksaan visual & console browser di 4 tab pada `375/768/1280px`, uji ganti bahasa `id <-> en` live, serta uji regresi interaktif dengan backend nyata (ubah peran, hapus pengguna lewat modal konfirmasi, refresh, filter, pencarian).

## Tahap B3: Notifikasi & Pesan Admin
### B3 Tahap 1 — Audit (SELESAI)
- [x] Badge `"2"` di lonceng Navbar terkonfirmasi hardcode dari `DashboardController::dashboardSummary()` (belum ada tabel `notifications` maupun `announcements`).
- [x] Model `User` sudah memakai trait `Notifiable`; fitur Admin berada di core `app/` (`AdminController`, `EnsureUserIsAdmin`, `AdminMetrics`, `AdminActivityLog`).

### B3 Tahap 2 — Backend (SELESAI)
- [x] Migrasi baru (berhasil dijalankan di MySQL lokal):
  - `2026_12_19_000001_create_announcements_table.php` (`admin_id`, `type`, `title`, `body`, `level`, `audience`, `audience_value`, `recipients_count`, `expires_at`, `revoked_at`, timestamps, index).
  - `2026_12_19_000002_create_notifications_table.php` (schema Laravel UUID + FK nullable `announcement_id` & index untuk join `read_count`, `revoked_at`, `expires_at`).
- [x] Model, Request, & Controller:
  - `app/Models/Announcement.php`
  - `app/Http/Requests/StoreAnnouncementRequest.php` (validasi ketat + sanitasi plain text: hapus isi `<script>`/`<style>` & `strip_tags`).
  - `app/Http/Controllers/Api/AnnouncementController.php` (fan-out `chunkById(500)` bulk insert di dalam `DB::transaction`, `read_count` via SQL subquery, log `send_announcement`/`revoke_announcement`).
  - `app/Http/Controllers/Api/NotificationController.php` (paginasi aktif + `unread_count`, `read` hanya milik sendiri, `read-all`, filter pesan ditarik/kedaluwarsa).
- [x] Route baru di `routes/api.php`:
  - Admin (`auth:sanctum` + `EnsureUserIsAdmin` + `throttle`): `GET /api/admin/announcements`, `POST /api/admin/announcements`, `PATCH /api/admin/announcements/{id}/revoke`, `DELETE /api/admin/announcements/{id}`.
  - User (`auth:sanctum`): `GET /api/notifications`, `POST /api/notifications/{id}/read`, `POST /api/notifications/read-all`.
- [x] Label log aktivitas `send_announcement` dan `revoke_announcement` ditambahkan di `AdminMetrics::getPaginatedLogs()`.
- [x] Feature test `tests/Feature/AdminAnnouncementTest.php` (7 test baru lulus): unauthenticated 401, non-admin 403, validasi & HTML-only body, strip HTML & fan-out `all`/`role`/`users`, isolasi baca milik sendiri & `read-all`, filter pesan ditarik/kedaluwarsa, serta pencatatan activity log.
- [x] **Hasil `php artisan test`:** 17 passed (202 assertions), 1 failed pre-existing (`Tests\Feature\ExampleTest` — `MissingAppKeyException`, tidak terkait B3 dan `.env` tidak diubah).

### B3 Tahap 3 & 4 — Frontend & Verifikasi (SELESAI)
- [x] **Audit pekerjaan setengah jadi:** `MessagesTab.jsx` (752 baris), `AdminDashboard.jsx` (tab `#pesan`), `LogsTab.jsx`, `adminApi.js`, dan `adminTranslations.js` sudah cocok dengan kontrak `AnnouncementController` & `NotificationController`. Kekurangan utama yang diperbaiki: seluruh style `MessagesTab` belum ada di `AdminDashboard.module.css`, dan error validasi backend per field belum ditampilkan.
- [x] **Tab Pesan Admin (`MessagesTab.jsx`, `AdminDashboard.module.css`, `ConfirmDialog.jsx/.module.css`):**
  - 3 kartu jenis pesan (`Pengumuman` biru, `Pemberitahuan` kuning/amber, `Saran / Tips` mint), judul (`max 120` + penghitung), isi (`max 1000` + penghitung), level `Info`/`Penting` (coral), kedaluwarsa opsional, target (`Semua`/`Peran`/`Pengguna tertentu` dengan pencarian debounce).
  - Pratinjau kartu identik dengan tampilan lonceng user.
  - Tombol **Kirim** dan **Tarik** memakai `ConfirmDialog` (ditambah prop opsional `icon` dan `tone="primary"` agar dialog kirim tidak memakai ikon tong sampah merah), toast sukses dengan maskot `Noti`, error validasi backend tampil per field.
  - Riwayat lengkap (jenis, judul, target, terkirim/terbaca, tanggal, status aktif/ditarik/kedaluwarsa, tombol Tarik via endpoint `revoke`).
- [x] **Lonceng Notifikasi (`Navbar.jsx` & `Navbar.module.css`):**
  - Mengambil data berhalaman dari `GET /api/notifications` (`per_page=10`) dan menggabungkan item lama dari `GET /api/dashboard-summary` berlabel `Sistem`/`System` (status sudah dilihat disimpan per user di `localStorage` `sn:system-notif-seen:<userId>`).
  - Badge coral = `unread_count` backend + item sistem yang belum dilihat (disembunyikan saat `0`).
  - Kartu dibedakan per jenis/level (ikon RemixIcon + badge + warna, level `penting` coral), klik tandai dibaca (`POST /api/notifications/{id}/read`), tombol **Tandai semua dibaca** (`POST /api/notifications/read-all`), empty state `Noti` (`tidur`), tombol **Muat lagi** untuk paginasi.
  - Polling tiap 60 detik, berhenti saat tab tidak aktif (`visibilitychange`), refresh saat panel dibuka, tutup dengan `Esc` (fokus kembali ke lonceng) & klik luar, `aria-label`/`aria-expanded`/`aria-controls`, tap target min `44px`, mobile `375px` memakai panel `position: fixed` tanpa scroll horizontal.
  - Logika logout, profil, dan bahasa di `Navbar.jsx` tidak diubah.
- [x] **Verifikasi otomatis:**
  - `npm run build` lolos (0 error, `817ms`).
  - ESLint bersih (0 error, 0 warning) pada 7 file JS/JSX yang disentuh (memperbaiki 2 error `react-hooks/set-state-in-effect` di `MessagesTab.jsx` & `Navbar.jsx`).
  - Cek silang CSS Modules: 72/72 class di `MessagesTab.jsx` & 64/64 class di `Navbar.jsx` terdefinisi.
  - `php artisan test`: 17 passed (202 assertions), 1 failed pre-existing (`Tests\Feature\ExampleTest` — `MissingAppKeyException`, `phpunit.xml` tidak diubah agar tidak menyimpan key).
- **Utang teknis:**
  - Notifikasi `"system"` masih hardcode di `DashboardController::dashboardSummary()` dan status dilihatnya disimpan di `localStorage`.
  - Pembaruan lonceng memakai polling 60 detik (bukan realtime WebSocket/SSE).
  - Uji interaktif end-to-end di browser (admin kirim/tarik, user baca/badge, 403 akses admin oleh user, ganti `id <-> en`, responsivitas `375/768/1280px`, dan regresi fitur lama) perlu tes manual pengguna.

### Polesan Footer Global (Logo, Kontak, Ikon Sosial)
- [x] **Struktur 2 kolom (`Footer.jsx` & `Footer.module.css`):**
  - Menghapus kolom **Fitur** dan **Akun** beserta tautannya (Kalender, Cloud, Kolaborasi, Dashboard, Profil, Keluar, Masuk, Daftar) dan key i18n lokal `FOOTER_TEXT` (`id` + `en`) yang tidak dipakai lagi. Fungsi logout di `Navbar.jsx` dan `Profile.jsx` tidak disentuh.
  - Kolom kiri menampilkan komponen logo bersama `<Brand tone="dark" />` (sama dengan `Navbar`) + deskripsi singkat.
  - Kolom kanan menampilkan bagian **Kontak** (email `CONTACT_EMAIL` `halo@smartnoted.id` `mailto:` & telepon `CONTACT_PHONE` `0851-9921-3852` `tel:+6285199213852` dengan ikon RemixIcon di dalam lingkaran) dan **Ikuti Kami / Follow Us** (6 ikon bulat 44x44px dari array `SOCIAL_LINKS` ber-URL placeholder + komentar `TODO`).
  - Tidak membuat badge Google Play / App Store.
  - Terkonfirmasi tidak ada footer ganda: `Home.jsx` memakai `<Footer variant="publik" />` dan `App.jsx` (`MainLayout`) memakai `<Footer variant="aplikasi" />`.
- [x] **Responsivitas, Aksesibilitas & Kontras:**
  - Desktop 2 kolom; menumpuk 1 kolom rata kiri pada `<= 900px` (termasuk tablet `768px` dan mobile `375px`), `flex-wrap: wrap` pada deret ikon sosial agar bebas scroll horizontal.
  - Semua ikon sosial memakai `aria-label`, `target="_blank"`, `rel="noopener noreferrer"`, tap target `44px`, dan `:focus-visible` (`outline: 3px solid var(--sun-400)`).
  - Ukuran teks isi min `14px` (`0.875rem`–`0.9375rem`), hover minimal hanya di `@media (hover: hover)` tanpa `translate`/`scale`, dan `prefers-reduced-motion` dihormati.
  - Kontras terhitung: putih/navy `15.43:1`, `blue-100`/navy `12.93:1`, `sun-400`/navy `7.56:1`, putih/lingkaran normal `10.90:1`, putih/lingkaran hover `7.76:1`. (Diperbaiki dari hover awal `sun-400` di atas putih 20% yang hanya `4.09:1`.)
- [x] **Verifikasi otomatis:**
  - `npm run build` lolos (0 error, `1.80s`).
  - ESLint `src/components/Footer.jsx` bersih (0 error, 0 warning).
  - Cek silang CSS Modules: 16/16 class terdefinisi.
  - Ketersediaan 6 ikon sosial + email/telepon terverifikasi di `remixicon@4.7.0`.
- **Perlu tes manual:** Pemeriksaan visual & console browser di Dashboard, Profil, dan Landing pada `375/768/1280px`, uji ganti bahasa `id <-> en` live, uji klik `mailto:`/`tel:`/fokus keyboard Tab, serta pengisian URL resmi pada `SOCIAL_LINKS`.

### Badge Aplikasi Mobile Footer (Segera Hadir)
- [x] **Penempatan & Gaya (`Footer.jsx` & `Footer.module.css`):**
  - Menambahkan bagian **Aplikasi Mobile / Mobile App** di kolom kiri di bawah deskripsi agar kedua kolom seimbang secara visual (`.footerBrandCol` diperlebar ke `max-width: 420px`).
  - Dua badge pil bergaya sendiri (bukan logo resmi Google Play/App Store): `ri-android-line` (`Android`) dan `ri-apple-line` (`iPhone`) dengan label kecil `"Segera hadir di"` / `"Coming soon on"` lewat `FOOTER_TEXT` (`id` + `en`).
  - Memakai `<div>` dengan `aria-disabled="true"` (tanpa tautan, tanpa `cursor: pointer`, tanpa `:hover`), latar navy lebih gelap `#0A1440`, border `2px solid rgba(255,255,255,0.28)`, dan bayangan 3D halus `0 3px 0 rgba(5,10,32,0.65)`. Ditambahkan komentar `TODO` untuk mengganti dengan badge resmi saat aplikasi rilis.
  - Responsif: berdampingan di desktop, `flex-wrap: wrap` & `max-width: 100%` agar membungkus/menumpuk rapi di `375px` tanpa scroll horizontal.
  - Tipografi & kontras: label kecil `12px`, teks platform `16px`, kontras `#FFFFFF` / `#0A1440` = `17.69:1` dan `#E3EBFF` / `#0A1440` = `14.82:1`.
- [x] **Verifikasi otomatis:**
  - `npm run build` lolos (0 error, `2.13s`).
  - ESLint `src/components/Footer.jsx` bersih (0 error, 0 warning).
  - Cek silang CSS Modules: 23/23 class terdefinisi.
  - Ikon `ri-android-line` dan `ri-apple-line` terverifikasi di `remixicon@4.7.0`.
- **Perlu tes manual:** Pemeriksaan visual & console browser di Dashboard, Profil, dan Landing pada `375/768/1280px`, uji ganti bahasa `id <-> en`, serta konfirmasi badge tidak bisa diklik dan tidak ada efek hover.

---
**LANGKAH BERIKUTNYA:**
Menunggu persetujuan pengguna untuk melanjutkan ke tahap berikutnya (setelah tes manual B3).
