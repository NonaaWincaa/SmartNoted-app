# Smart Noted — Aplikasi Manajemen Belajar & Kolaborasi

Aplikasi web full-stack menggunakan **Laravel 12 (HMVC `nwidart/laravel-modules` + Sanctum REST API)** dan **ReactJS + Vite + React Router**.

## Struktur Modul
- **Core**: Autentikasi (Sanctum), Homepage, Dashboard, Profil User, Scan Tulisan Tangan
- **`Modules/Kalender/`**: Manajemen jadwal akademik & tugas
- **`Modules/Cloud/`**: Penyimpanan & unggah file belajar (`Storage::disk('public')`)
- **`Modules/Kolaborasi/`**: Ruang rapat video & grup diskusi
- **Panel Admin**: Statistik lintas user, manajemen pengguna, dan moderasi modul

## Panduan Instalasi

### 1. Backend (Laravel)
```bash
composer install
cp .env.example .env
php artisan key:generate
```
Pastikan MySQL XAMPP berjalan dan buat database `db_tubes_app`, lalu sesuaikan `.env`:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=db_tubes_app
DB_USERNAME=root
DB_PASSWORD=
```
Jalankan migrasi, seeder, dan storage link:
```bash
php artisan migrate:fresh --seed
php artisan storage:link
php artisan serve
```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

## Akun Demo
- **Admin**: `admin@example.com` / `password123`
- **User Biasa**: `wincarlin@example.com` / `password123`
