# Laporan Proyek SmartNoted-app

## Konfigurasi .env

### 1. Perubahan yang Dilakukan

**Frontend (`frontend/`):**
- Memverifikasi [frontend/src/services/api.js](file:///C:/laragon/www/SmartNoted-app/frontend/src/services/api.js): `baseURL` sudah membaca `import.meta.env.VITE_API_URL` dengan nilai cadangan `'http://127.0.0.1:8000/api'`.
- Melakukan pencarian string `"127.0.0.1"`, `"localhost"`, `"http://"`, dan `"https://"` di `frontend/src/`: tidak ditemukan alamat server backend yang ditulis langsung di luar `api.js` (URL eksternal di `Dashboard.jsx`, `Collaboration.jsx`, dan `Profile.jsx` merupakan tautan/CDN eksternal publik), dan [frontend/src/cloud/Cloud.jsx](file:///C:/laragon/www/SmartNoted-app/frontend/src/cloud/Cloud.jsx) sudah menggunakan `file.file_url` apa adanya dari respons API.
- Membuat [frontend/.env.example](file:///C:/laragon/www/SmartNoted-app/frontend/.env.example) berisi `VITE_API_URL=http://127.0.0.1:8000/api` beserta komentar singkat berbahasa Indonesia, serta membuat `frontend/.env` (atas permintaan lanjutan pemilik proyek) dengan `VITE_API_URL=http://127.0.0.1:8000/api`.
- Memperbarui [frontend/.gitignore](file:///C:/laragon/www/SmartNoted-app/frontend/.gitignore) untuk mengecualikan `.env` dan `.env.local`, serta memastikan `.env.example` tetap dapat di-commit (`!.env.example`).

**Backend (root project):**
- Memperbarui [config/cors.php](file:///C:/laragon/www/SmartNoted-app/config/cors.php): `allowed_origins` membaca `env('FRONTEND_URL')` dengan dukungan daftar domain dipisah koma (`explode`, `trim`, `array_filter`, `array_values`), nilai bawaan `http://localhost:5173,http://127.0.0.1:5173`, serta tidak memakai `'*'` karena `supports_credentials` bernilai `true`.
- Memperbarui [.env.example](file:///C:/laragon/www/SmartNoted-app/.env.example) agar memuat `APP_URL=http://127.0.0.1:8000`, `FRONTEND_URL=http://127.0.0.1:5173`, `FILESYSTEM_DISK=public`, dan pengaturan MySQL (`DB_CONNECTION=mysql`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_DATABASE=db_tubes_app`, `DB_USERNAME=root`, `DB_PASSWORD=`).
- Memperbarui `.env` backend (atas permintaan lanjutan pemilik proyek) agar memuat `APP_URL=http://127.0.0.1:8000`, `FRONTEND_URL=http://127.0.0.1:5173,http://localhost:5173`, dan `FILESYSTEM_DISK=public` (pengaturan `DB_DATABASE=db_tubes_app` dan `APP_KEY` dipertahankan). Note: `FRONTEND_URL` diisi dua origin lokal agar `fruitcake/php-cors` memvalidasi header `Origin` secara dinamis dan tidak mengembalikan `Access-Control-Allow-Origin` untuk origin asing seperti `http://evil.example`.
- Memeriksa [config/sanctum.php](file:///C:/laragon/www/SmartNoted-app/config/sanctum.php) dan [bootstrap/app.php](file:///C:/laragon/www/SmartNoted-app/bootstrap/app.php): middleware `statefulApi()` tidak diaktifkan dan origin Vite (`5173`) tidak berada di `stateful`, sehingga autentikasi API konsisten menggunakan token Bearer tanpa konflik cookie SPA/CSRF.
- Memindahkan pembacaan `env('FRONTEND_URL')` dari [routes/web.php](file:///C:/laragon/www/SmartNoted-app/routes/web.php) ke [config/app.php](file:///C:/laragon/www/SmartNoted-app/config/app.php) (`frontend_url`), dan memperbarui `routes/web.php` agar memakai `config('app.frontend_url', 'http://127.0.0.1:5173')` sehingga tidak ada lagi pemanggilan `env()` maupun konfigurasi hardcoded di luar `config/`.

### 2. Hasil Verifikasi (Bagian C)

1. **`php artisan config:clear` dan `php artisan route:list --path=api`**:
   - **Berhasil (exit code 0):** `Configuration cache cleared successfully.` dan menampilkan 26 route API tanpa error.
2. **Permintaan Preflight CORS (`Invoke-WebRequest -Method Options -Uri http://127.0.0.1:8000/api/login`)**:
   - **Origin `http://127.0.0.1:5173`:** status `204`, header `Access-Control-Allow-Origin: http://127.0.0.1:5173` muncul bersama `Access-Control-Allow-Credentials: true` dan `Access-Control-Allow-Methods: POST`.
   - **Origin `http://evil.example`:** status `204`, header `Access-Control-Allow-Origin` **tidak muncul**.
3. **`cd frontend; npm run build`**:
   - **Gagal (exit code 1):** Vite berhasil memproses 111 modul, namun build gagal pada 2 error `UNRESOLVED_IMPORT` pra-ada di [frontend/src/user/Profile.jsx](file:///C:/laragon/www/SmartNoted-app/frontend/src/user/Profile.jsx) (`import Sidebar from "../components/Sidebar"` dan `import "../styles/main.css"` karena kedua file tersebut sudah terhapus di perubahan workspace sebelum tugas ini, dan `Profile.jsx` tidak diubah agar mematuhi aturan tidak mengubah UI).

### 3. Langkah untuk Pemilik Proyek

File `frontend/.env` sudah dibuat dan file `.env` backend sudah diperbarui dengan `APP_URL=http://127.0.0.1:8000`, `FRONTEND_URL=http://127.0.0.1:5173,http://localhost:5173`, serta `FILESYSTEM_DISK=public` (dengan `DB_DATABASE=db_tubes_app` tetap terjaga). Apabila server masih berjalan dari sesi sebelumnya, pemilik proyek cukup me-restart server backend (`php artisan serve`) dan dev server frontend (`npm run dev`) agar konfigurasi terbaru terbaca, serta memastikan nilai `.env` backend sesuai apabila dipakai di environment produksi/domain berbeda.
