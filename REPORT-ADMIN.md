# Laporan Pembaruan Panel Admin Smart Noted

Branch: `feat/admin-dashboard` (bercabang dari `fix/regresi-tampilan`)

## 1. Ringkasan Hasil dan Daftar File

Panel Admin dibangun ulang menjadi dashboard pemantauan dan pengelolaan pengguna berbasis agregasi SQL (`AdminMetrics`), REST API berhalaman, log tindakan administratif, serta antarmuka React dengan CSS Modules bergaya Material Design 3 / Google Workspace (`#FFFFFF` + `#F8F9FA` + `#E0E3E7` + `#1A73E8`). Seluruh perubahan terisolasi di inti `app/`, `database/`, `routes/`, `tests/Feature/Admin/`, dan `frontend/src/admin/` tanpa menyentuh `Navbar.jsx`, modul `Kalender`, `Kolaborasi`, atau file UI/CSS bersama lainnya.

### File Ditambah
- `app/Services/AdminMetrics.php` — layanan agregasi metrik ringkasan, pencarian/filter pengguna berhalaman, konten modul read-only, dan log aktivitas.
- `app/Models/AdminActivityLog.php` — model Eloquent untuk tabel `admin_activity_logs`.
- `database/migrations/2026_12_16_000001_create_admin_activity_logs_table.php` — migrasi tabel log aktivitas admin di inti aplikasi.
- `database/seeders/AdminDemoSeeder.php` — seeder demo opsional yang idempoten (tidak dipanggil dari `DatabaseSeeder`).
- `tests/Feature/Admin/AdminDashboardTest.php` — pengujian PHPUnit fitur Panel Admin (otorisasi 401/403, metrik, privasi, filter/pencarian, proteksi 422, pencatatan log).
- `frontend/src/admin/adminApi.js` — pembungkus panggilan API admin via `../services/api` dan helper pemformatan angka/waktu/ukuran.
- `frontend/src/admin/AdminDashboard.module.css` — styling lokal CSS Modules sesuai token dan responsif (`<960px` dan `<560px`).
- `frontend/src/admin/AdminConfirmDialog.jsx` — dialog konfirmasi hapus pengguna di dalam halaman.
- `frontend/src/admin/AdminPagination.jsx` — footer paginasi seragam untuk tab Pengguna, Konten, dan Log aktivitas.
- `frontend/src/admin/OverviewTab.jsx` — tab Ringkasan (KPI, Perlu ditindaklanjuti, Penggunaan per fitur 7 batang, Pengguna ringkas, Aktivitas terbaru).
- `frontend/src/admin/UsersTab.jsx` — tab Pengguna (pencarian debounce 300ms, 4 filter, paginasi 10/halaman, ubah peran, hapus dengan proteksi).
- `frontend/src/admin/ContentTab.jsx` — tab Konten read-only berhalaman (Kalender, Cloud, Kolaborasi).
- `frontend/src/admin/LogsTab.jsx` — tab Log aktivitas admin berhalaman.
- `REPORT-ADMIN.md` — laporan akhir ini.

### File Diubah
- `app/Http/Controllers/Api/AdminController.php` — menambahkan `overview`, `content`, `logs`; memperbarui `users` menjadi berhalaman + terfilter; menambahkan proteksi diri sendiri/admin terakhir (HTTP 422) serta pencatatan `AdminActivityLog` pada `updateUserRole` dan `deleteUser`; menghapus metode lama `stats` dan `modulesData` setelah UI bermigrasi.
- `routes/api.php` — menambahkan rute `/admin/overview`, `/admin/content/{module}`, `/admin/logs` dan menghapus rute lama `/admin/stats` serta `/admin/modules-data`.
- `frontend/src/admin/AdminDashboard.jsx` — membangun ulang navigasi tab (`#ringkasan`, `#pengguna`, `#konten`, `#log`) beserta dukungan keyboard dan state terpadu.

### File Dihapus
- Tidak ada file yang dihapus dari disk; dua endpoint lama (`GET /api/admin/stats` dan `GET /api/admin/modules-data`) dihapus dari `routes/api.php` dan `AdminController.php` setelah `git grep` memastikan tidak ada lagi pemakaian di kode frontend maupun modul.

---

## 2. Daftar Endpoint Admin

Semua endpoint berada di grup `prefix('admin')` dengan middleware `auth:sanctum` dan `EnsureUserIsAdmin`.

| Metode | Path | Parameter | Ringkasan & Contoh Respons |
|---|---|---|---|
| `GET` | `/api/admin/overview` | - | Mengembalikan KPI 7 hari, item perhatian, penggunaan per fitur, 4 pengguna terbaru aktif, dan 5 aktivitas terbaru. |
| `GET` | `/api/admin/users` | `search`, `filter` (`all`\|`admin`\|`cloud_near_full`\|`not_started`), `page`, `per_page` | Daftar pengguna berhalaman (`items`, `meta`, `summary.admin_count`). |
| `GET` | `/api/admin/content/{module}` | `{module}` = `kalender`\|`cloud`\|`kolaborasi`, `search`, `page`, `per_page` | Konten modul read-only berhalaman (404 jika modul tidak valid). Pencarian hanya mencocokkan metadata & pemilik tanpa menyentuh `note` tugas atau `message` chat. |
| `GET` | `/api/admin/logs` | `page`, `per_page` | Daftar log tindakan admin (`update_role`, `delete_user`) berhalaman. |
| `PUT` | `/api/admin/users/{id}/role` | Body: `{ "role": "admin" \| "user" }` | Mengubah peran pengguna. Menolak `422` jika menurunkan diri sendiri atau admin terakhir. Mencatat log. |
| `DELETE` | `/api/admin/users/{id}` | Path: `id` | Menghapus pengguna beserta token Sanctum-nya. Menolak `422` jika menghapus diri sendiri atau admin terakhir. Mencatat log dengan `target_name` tersimpan sebagai teks. |

Contoh respons `GET /api/admin/overview`:
```json
{
  "status": "success",
  "data": {
    "period_days": 7,
    "kpi": {
      "active_users": { "count": 2, "total_users": 4 },
      "new_users": { "count": 2, "previous_count": 1, "delta": 1 },
      "cloud_storage": {
        "total_bytes": 20401094656,
        "total_gb": 19,
        "added_bytes_7d": 19864223744,
        "added_gb_7d": 18.5,
        "near_full_count": 1,
        "quota_bytes": 21474836480
      },
      "active_rooms": { "count": 2, "total_rooms": 3, "created_7d": 1 }
    },
    "attention": [
      {
        "key": "cloud_near_full",
        "severity": "important",
        "badge_label": "Penting",
        "count": 1,
        "title": "1 pengguna mendekati batas kuota Cloud",
        "description": "Budi Hampir Penuh (92,5%)",
        "action_label": "Lihat pengguna",
        "target_tab": "users",
        "target_filter": "cloud_near_full"
      }
    ],
    "features": [
      {
        "key": "kalender",
        "label": "Kalender",
        "count_7d": 2,
        "previous_count_7d": 1,
        "unit": "tugas dibuat",
        "daily_series": [0, 0, 0, 0, 1, 0, 1],
        "change_type": "up",
        "change_percent": 100
      }
    ],
    "recent_users": [],
    "activity": []
  }
}
```

---

## 3. Daftar Metrik, Rumus, Sumber Data, dan Metrik yang Tidak Ditampilkan

Acuan jendela waktu 7 hari memakai `Carbon::now(config('app.timezone'))->startOfDay()->subDays(6)` hingga saat ini (7 hari kalender termasuk hari ini), dan pembanding 7 hari sebelumnya adalah `[start - 7 hari, start)`.

### Metrik yang Ditampilkan
1. **Pengguna aktif**: `COUNT(DISTINCT personal_access_tokens.tokenable_id)` dengan `tokenable_type = App\Models\User` dan `last_used_at >= awal_7_hari`, digabung (`JOIN`) ke `users`; pembanding total: `COUNT(users.id)`.
2. **Pengguna baru**: `COUNT(users.id)` dengan `created_at` dalam 7 hari terakhir; delta = `count_7d - count_prev_7d`.
3. **Penyimpanan Cloud**: `SUM(cloud_files.size_bytes)` dibagi `1024^3` (1 desimal); penambahan 7 hari = `SUM(size_bytes)` untuk `created_at` dalam 7 hari terakhir; pengguna hampir penuh = jumlah user dengan `SUM(size_bytes) >= 0.9 * 20 GB` (`20 * 1024 * 1024 * 1024` byte, sesuai `CloudController::index`).
4. **Room aktif**: `COUNT(kolaborasi_rooms.id)` dengan `is_active = true`; total room = `COUNT(kolaborasi_rooms.id)`; room baru 7 hari = `COUNT` dengan `created_at` dalam 7 hari terakhir.
5. **Perlu ditindaklanjuti**:
   - *Cloud hampir penuh*: user dengan total `size_bytes >= 90%` kuota (menampilkan nama & persentase maksimal 2 pengguna teratas).
   - *Room tidak aktif > 30 hari*: jumlah `kolaborasi_rooms` dengan `COALESCE(MAX(kolaborasi_messages.created_at), kolaborasi_rooms.created_at) < now - 30 hari`.
   - *Pengguna belum memulai*: user dengan `role != 'admin'` yang tidak memiliki baris di `kalender_tasks`, `cloud_files`, `kolaborasi_rooms`, maupun `kolaborasi_room_members`.
6. **Penggunaan per fitur (Kalender, Cloud, Kolaborasi)**: agregasi `DATE(created_at)` dan `COUNT(*)` selama 7 hari untuk grafik mini 7 batang, dibandingkan dengan jumlah 7 hari sebelumnya (jika pembanding `0` dan saat ini `> 0`, ditampilkan `"baru"`).
7. **Aktivitas terbaru**: 5 kejadian terbaru gabungan dari `users` (`mendaftar`), `cloud_files` (`mengunggah file` + judul file), `kolaborasi_rooms` (`membuat room` + judul room), dan `kalender_tasks` (`menambah sebuah tugas` tanpa judul maupun catatan).

### Metrik yang Sengaja Tidak Ditampilkan
- **Tren pengguna aktif minggu ini vs minggu lalu**: `personal_access_tokens.last_used_at` hanya menyimpan waktu pemakaian terakhir (ditimpa setiap permintaan), bukan log historis harian sesi, sehingga jumlah pengguna aktif minggu lalu tidak dapat dihitung dengan benar.
- **Jumlah tugas terlambat / jatuh tempo dari Kalender**: kolom `kalender_tasks.date` bertipe teks (`string`), bukan kolom `DATE`/`DATETIME` terstandar, dan tidak ada kolom status selesai pada tabel tugas, sehingga perhitungan keterlambatan tidak andal tanpa mengubah skema modul.

---

## 4. Bukti Verifikasi dan Keterbatasan

### Hasil Verifikasi yang Dijalankan
- **Rute Admin** (`php artisan route:list --path=admin`): menampilkan tepat 6 rute (`overview`, `users`, `PUT users/{id}/role`, `DELETE users/{id}`, `content/{module}`, `logs`).
- **Migrasi MySQL lokal** (`php artisan migrate --force` dan uji `AdminMetrics::getOverview()` lewat `php artisan tinker`): tabel `admin_activity_logs` berhasil dibuat (`335.24ms`) dan query agregasi `getOverview()` berjalan di MySQL tanpa galat.
- **Pengujian PHPUnit Admin** (`php artisan test tests/Feature/Admin/AdminDashboardTest.php`): **5 passed (92 assertions)** dalam `1.08s`.
- **Full test suite** (`php artisan test`): **6 passed (87 assertions), 1 failed**. Satu kegagalan berasal dari `Tests\Feature\ExampleTest` (pra-eksis di cabang dasar `fix/regresi-tampilan` karena `app/Http/Middleware/HandleInertiaRequests.php` telah dihapus sementara `bootstrap/app.php` masih mendaftarkannya; di luar cakupan tugas admin).
- **ESLint** (`npx eslint src/admin`): keluar dengan kode `0` (0 error, 0 warning).
- **Build produksi Vite** (`npm run build` di `frontend/`): sukses dalam `645ms`.
- **Pemeriksaan file terlarang**: `git diff --name-only fix/regresi-tampilan...HEAD | findstr /i "Modules/Kalender Modules/Kolaborasi frontend/src/kalender frontend/src/kolaborasi"` kosong, dan seluruh perubahan frontend yang di-commit hanya berada di `frontend/src/admin/**`.

### Yang Tidak Bisa Diverifikasi
- **Verifikasi visual browser otomatis** (screenshot `/admin` pada lebar `1280` dan `390` serta pemeriksaan console browser): tidak dilakukan karena alat browser otomatis (`playwright` / `puppeteer`) tidak terpasang di lingkungan ini.

---

## 5. Hal yang Memerlukan Keputusan Pemilik / Tim Lain

1. **Tipe kolom `kalender_tasks.date`**: jika ke depan ingin memantau tugas jatuh tempo atau terlambat di Panel Admin, tim Modul Kalender perlu menimbang migrasi kolom tanggal terstandar (`DATE`) dan status penyelesaian tugas.
2. **Zona waktu aplikasi (`config/app.timezone`)**: saat ini bernilai `UTC` di `config/app.php`. Jika seluruh pelaporan harian admin ingin mengikuti waktu Indonesia Barat (`Asia/Jakarta`), ubah konfigurasi `APP_TIMEZONE` / `config/app.php`.
3. **Middleware `HandleInertiaRequests` di `bootstrap/app.php`**: cabang dasar menghapus file middleware-nya namun referensinya masih ada di `bootstrap/app.php`, yang menyebabkan `Tests\Feature\ExampleTest` gagal saat rute web `/` dipanggil.
4. **Retensi `admin_activity_logs`**: saat ini log disimpan permanen; pemilik proyek dapat menentukan kebijakan pembersihan/arsip berkala bila jumlah baris bertambah besar.
