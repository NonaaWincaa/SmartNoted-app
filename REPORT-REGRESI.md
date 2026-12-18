# Laporan Perbaikan Regresi Tampilan Smart Noted

**Branch:** `fix/regresi-tampilan`

## 1. Penyebab Sebenarnya (dengan Bukti Perintah)

1. **Menu atas (Navbar) polos tanpa bar/gaya**:
   - `git status` menunjukkan `frontend/src/styles/main.css` dan `frontend/src/styles/mainhomepage.css` berstatus `deleted`, sedangkan `frontend/src/components/Navbar.jsx` masih memakai struktur lama (`<nav>`, `className="logo"`, `className="navbar"`, `className="cta"`).
   - `git show HEAD:frontend/src/styles/main.css` dan `git show HEAD:frontend/src/styles/mainhomepage.css` membuktikan aturan CSS untuk `nav`, `.logo`, `.navbar`, `.cta`, `.container`, `.app-wrapper`, `.item`, `.upload-btn`, `.action-btn`, `.btn-primary`, `.btn-secondary`, serta variabel `--primary-bg`, `--secondary-ui`, `--accent-color`, `--accent-hover`, `--text-main`, `--text-muted`, `--white`, `--shadow`, dan `--shadow-lg` dulunya berada di kedua file yang dihapus tersebut.
   - `Get-ChildItem -Path $env:USERPROFILE -Recurse -Filter "perubahan-smartnoted-v3*.zip"` (dan pengecekan `Downloads`, `Desktop`, `Documents`) tidak menemukan paket zip v3, sehingga `Navbar.module.css`, `Brand.module.css`, `Footer.module.css`, dan `Profile.module.css` memang belum terpasang di workspace; perbaikan dilakukan langsung pada kode yang tersedia atas persetujuan pemilik proyek.
2. **Semua ikon `ri-*` hilang**:
   - `git diff frontend/index.html` menunjukkan `<link href="https://cdn.jsdelivr.net/npm/remixicon@4.7.0/fonts/remixicon.css" rel="stylesheet"/>` sudah dihapus.
   - `git show HEAD:frontend/package.json` dan pembacaan `frontend/src/main.jsx` membuktikan paket `remixicon` belum dipasang di npm dan `remixicon/fonts/remixicon.css` belum di-import di `main.jsx`.
3. **Build Vite gagal karena impor lama di `Profile.jsx`**:
   - `npm run build` sebelumnya gagal dengan 2 error `UNRESOLVED_IMPORT` di `frontend/src/user/Profile.jsx` karena masih mengimpor `../components/Sidebar` (yang tidak digunakan) dan `../styles/main.css` yang sudah terhapus.

## 2. Daftar File yang Diubah / Ditambah / Dihapus

- **Ditambah**:
  - [Navbar.module.css](file:///C:/laragon/www/SmartNoted-app/frontend/src/components/Navbar.module.css) — CSS Module scoped untuk bar navigasi putih (`--sn-paper`, `--sn-line`, `--sn-blue`, `--sn-ink`, `--sn-muted`, `--sn-danger`), avatar inisial, tautan menu, tombol `Keluar`, dan layout responsif.
  - [REPORT-REGRESI.md](file:///C:/laragon/www/SmartNoted-app/REPORT-REGRESI.md) — laporan regresi tampilan ini.
- **Diubah**:
  - [package.json](file:///C:/laragon/www/SmartNoted-app/frontend/package.json) & [package-lock.json](file:///C:/laragon/www/SmartNoted-app/frontend/package-lock.json) — menambahkan dependensi lokal `remixicon` (`^4.7.0`).
  - [main.jsx](file:///C:/laragon/www/SmartNoted-app/frontend/src/main.jsx) — meng-import `remixicon/fonts/remixicon.css` secara lokal sebelum `./styles/tokens.css`.
  - [Brand.jsx](file:///C:/laragon/www/SmartNoted-app/frontend/src/components/Brand.jsx) — menambahkan prop opsional `to = "/"` agar Navbar dapat mengarahkan logo ke `/dashboard` atau `/admin` tanpa mengubah perilaku Home/Login/Register.
  - [Navbar.jsx](file:///C:/laragon/www/SmartNoted-app/frontend/src/components/Navbar.jsx) — menggunakan `<Brand />`, `Navbar.module.css`, urutan menu yang sama (`Dashboard`, `Kalender`, `Cloud`, `Kolaborasi`, `Admin Panel` khusus admin), tautan `Profile` dengan avatar inisial, serta tombol `Keluar`.
  - [tokens.css](file:///C:/laragon/www/SmartNoted-app/frontend/src/styles/tokens.css) — menambahkan `--sn-blue-tint`, pemetaan variabel lama (`--primary-bg`, `--secondary-ui`, `--accent-color`, `--accent-hover`, `--text-main`, `--text-muted`, `--white`, `--shadow`, `--shadow-lg`) ke palet `--sn-*`, serta blok kompatibilitas `.app-wrapper`, `.container`, `.btn-primary`, dan `.btn-secondary`.
  - [maincloud.css](file:///C:/laragon/www/SmartNoted-app/frontend/src/styles/maincloud.css) — memulihkan `.item`, `.upload-btn`, `.action-btn`, `.action-btn.download`, `.action-btn.edit`, dan `.action-btn.delete`.
  - [maindashboar.css](file:///C:/laragon/www/SmartNoted-app/frontend/src/styles/maindashboar.css) — memulihkan kelas tata letak profil (`.profile-container`, `.profile-card`, `.profile-hero`, `.profile-info-header`, `.profile-avatar-wrapper`, `.profile-avatar`, `.profile-name-section`, `.profile-body`, `.profile-nav`, `.profile-nav-btn`, `.profile-content`, `.profile-content-box`, `.form-grid`, `.form-item`, `.profile-actions`, `.btn-save`).
  - [Profile.jsx](file:///C:/laragon/www/SmartNoted-app/frontend/src/user/Profile.jsx) — menghapus impor mati `Sidebar` dan `../styles/main.css`, serta mengimpor `../styles/maindashboar.css`.
- **Dihapus**: tidak ada penghapusan tambahan pada langkah ini (file lama `HandleInertiaRequests.php`, `Sidebar.jsx`, `main.css`, `mainhomepage.css`, `mainlogin.css`, `mainregister.css` sudah berstatus terhapus sejak sebelum langkah ini dan `bootstrap/app.php` sudah bersih dari `HandleInertiaRequests`).

## 3. Daftar Kelas Yatim yang Dipulihkan dan Lokasi File

| Kelas Yatim Sebelumnya | Asal Sebelumnya | Lokasi Pemulihan |
|---|---|---|
| `logo`, `navbar`, `main-nav-btns`, `cta` | `main.css` / `mainhomepage.css` | Diganti CSS Module scoped di [Navbar.module.css](file:///C:/laragon/www/SmartNoted-app/frontend/src/components/Navbar.module.css) & [Navbar.jsx](file:///C:/laragon/www/SmartNoted-app/frontend/src/components/Navbar.jsx) |
| `app-wrapper`, `container`, `btn-primary`, `btn-secondary` | `main.css` / `mainhomepage.css` | [tokens.css](file:///C:/laragon/www/SmartNoted-app/frontend/src/styles/tokens.css) (blok Kompatibilitas) |
| `item`, `upload-btn`, `action-btn`, `download`, `edit`, `delete` | `main.css` / `mainhomepage.css` | [maincloud.css](file:///C:/laragon/www/SmartNoted-app/frontend/src/styles/maincloud.css) |
| `profile-container`, `profile-card`, `profile-hero`, `profile-info-header`, `profile-avatar-wrapper`, `profile-avatar`, `profile-name-section`, `profile-body`, `profile-nav`, `profile-nav-btn`, `active`, `profile-content`, `profile-content-box`, `form-grid`, `form-item`, `full`, `profile-actions`, `btn-save` | Kelas markup di `Profile.jsx` | [maindashboar.css](file:///C:/laragon/www/SmartNoted-app/frontend/src/styles/maindashboar.css) |

## 4. Hasil Verifikasi & Batasan

- **`npx eslint src/main.jsx src/components/Navbar.jsx src/components/Brand.jsx src/user/Profile.jsx`**: lulus (exit code `0`, 0 error, 0 warning).
- **`npm run build` (`frontend/`)**: sukses dalam `1.12s` (`✓ 113 modules transformed`), menghasilkan berkas font lokal termasuk `dist/assets/remixicon-BDfE_iBv.woff2` (`182292` bytes), dan folder `dist` sudah dihapus kembali (`Test-Path dist` = `False`).
- **Audit kelas yatim CSS**: seluruh halaman & komponen milik kita (`App.jsx`, `Navbar.jsx`, `Footer.jsx`, `Brand.jsx`, `Dashboard.jsx`, `Cloud.jsx`, `AdminDashboard.jsx`, `Profile.jsx`, `Collaboration.jsx`, `Login.jsx`, `Register.jsx`, `AuthShell.jsx`) = **0 kelas yatim**. *(Catatan pembacaan skrip: `Toast.jsx` memiliki `ds-toast-message` yang hanya pembungkus teks, `Home.jsx` memiliki `styles.step` yang tidak memiliki rule khusus di `Home.module.css`, dan `Calendar.jsx` memiliki `empty`, `task-form-container`, serta `selected` yang memang tidak disentuh sesuai aturan larangan).*
- **Smoke test dev server**: `php artisan serve` (`http://127.0.0.1:8000/api/home-summary`) dan `npm run dev` (`http://127.0.0.1:5173`) sama-sama mengembalikan HTTP `200`.
- **Pemeriksaan file terlarang**: `git diff --name-only | findstr /i "Modules/Kalender Modules/Kolaborasi kalender kolaborasi"` kosong (`FORBIDDEN_EXIT=1`).
- **Yang TIDAK bisa diverifikasi**: verifikasi visual di browser otomatis (screenshot `/dashboard`, `/cloud`, `/profile`, `/admin`, `/calendar`, `/collaboration` serta pengecekan error runtime console browser setelah login) **tidak dilakukan** karena perangkat otomasi browser seperti Playwright/Puppeteer tidak tersedia di project/lingkungan ini.

## 5. Hal yang Masih Tampak Janggal (Butuh Keputusan Pemilik, Tidak Dikerjakan)

1. **Data profil statis di [Profile.jsx](file:///C:/laragon/www/SmartNoted-app/frontend/src/user/Profile.jsx)**: nama `"Wincarlinn"`, email `"wincarlinn@gmail.com"`, subjudul `"Mahasiswa • Akun terverifikasi"`, dan avatar Dicebear masih ditulis keras, serta submit form hanya menampilkan `alert("Berhasil Disimpan!")` tanpa membaca/mengirim data user ke API.
2. **Statistik & notifikasi statis di [Dashboard.jsx](file:///C:/laragon/www/SmartNoted-app/frontend/src/dashboard/Dashboard.jsx)**: angka `24`, `8`, `1.2 GB`, item notifikasi contoh, dan tautan `"Lihat Semua"` (`href="#"`) masih statis, belum mengambil ringkasan dinamis dari API `/dashboard-summary`.
3. **Aturan `!important` & pencampuran warna inline**: [index.css](file:///C:/laragon/www/SmartNoted-app/frontend/src/index.css) masih memakai `!important` pada `footer`, `.container`, `.dashboard-container`, `.meet-container`, `.calendar-right-pane`, dan beberapa komponen lama (`Profile.jsx`, `Cloud.jsx`) masih memakai warna ungu/indigo inline (`#4f46e5`, `#7c3aed`, `#eef2ff`) alih-alih token biru `--sn-*`.
4. **Sel kosong kalender & `styles.step`**: di [Calendar.jsx](file:///C:/laragon/www/SmartNoted-app/frontend/src/kalender/Calendar.jsx) sel `.day.empty` masih memakai background/border `.day` karena tidak ada override khusus di `mainkalender.css` (tidak diubah karena berada di file terlarang), dan `.step` di `Home.module.css` belum memiliki deklarasi CSS sendiri.
