<?php

namespace Database\Seeders;

use App\Models\User;
use App\Services\AdminMetrics;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Modules\Cloud\Models\CloudFile;
use Modules\Kalender\Models\KalenderTask;
use Modules\Kolaborasi\Models\KolaborasiMessage;
use Modules\Kolaborasi\Models\KolaborasiRoom;
use Modules\Kolaborasi\Models\KolaborasiRoomMember;

/**
 * Seeder demo opsional untuk Panel Admin (tidak dipanggil otomatis dari DatabaseSeeder).
 * Jalankan manual: php artisan db:seed --class=AdminDemoSeeder
 */
class AdminDemoSeeder extends Seeder
{
    public function run(): void
    {
        $password = Hash::make('password123');

        $nadia = User::firstOrCreate(
            ['email' => 'nadia.demo@example.com'],
            ['name' => 'Nadia Pratama', 'role' => 'user', 'password' => $password]
        );

        $bagus = User::firstOrCreate(
            ['email' => 'bagus.demo@example.com'],
            ['name' => 'Bagus Santoso', 'role' => 'user', 'password' => $password]
        );

        User::firstOrCreate(
            ['email' => 'citra.demo@example.com'],
            ['name' => 'Citra Lestari', 'role' => 'user', 'password' => $password]
        );

        // Tugas Kalender contoh
        KalenderTask::firstOrCreate(
            ['user_id' => $nadia->id, 'title' => 'Review Catatan Kuliah Minggu 12'],
            ['date' => now()->addDays(2)->format('Y-m-d'), 'time' => '10:00', 'priority' => 'high']
        );

        KalenderTask::firstOrCreate(
            ['user_id' => $bagus->id, 'title' => 'Ringkasan Bab Metodologi'],
            ['date' => now()->addDays(4)->format('Y-m-d'), 'time' => '14:00', 'priority' => 'medium']
        );

        // File Cloud contoh (Nadia mendekati kuota 20 GB)
        $nearFullSize = (int) round(AdminMetrics::CLOUD_QUOTA_BYTES * 0.92);
        CloudFile::firstOrCreate(
            ['user_id' => $nadia->id, 'title' => 'Arsip Video Presentasi Demo.zip'],
            [
                'type' => 'ZIP',
                'size_label' => '18.4 GB',
                'size_bytes' => $nearFullSize,
                'icon' => 'ri-file-3-line',
                'icon_class' => 'icon-fold',
            ]
        );

        CloudFile::firstOrCreate(
            ['user_id' => $bagus->id, 'title' => 'Modul Praktikum Basis Data.pdf'],
            [
                'type' => 'PDF',
                'size_label' => '24 MB',
                'size_bytes' => 24 * 1024 * 1024,
                'icon' => 'ri-file-pdf-2-line',
                'icon_class' => 'icon-pdf',
            ]
        );

        // Room Kolaborasi aktif & contoh pesan
        $activeRoom = KolaborasiRoom::firstOrCreate(
            ['meeting_code' => 'DEMO-ADM1'],
            ['user_id' => $nadia->id, 'title' => 'Kelompok Riset Webpro', 'is_active' => true]
        );

        KolaborasiRoomMember::firstOrCreate(
            ['room_id' => $activeRoom->id, 'user_id' => $nadia->id],
            ['role' => 'admin']
        );

        KolaborasiRoomMember::firstOrCreate(
            ['room_id' => $activeRoom->id, 'user_id' => $bagus->id],
            ['role' => 'member']
        );

        KolaborasiMessage::firstOrCreate(
            ['room_id' => $activeRoom->id, 'user_id' => $bagus->id, 'message' => 'Slide presentasi sudah siap ditinjau.'],
            ['sender_name' => $bagus->name, 'sender_initial' => 'B']
        );

        // Room tanpa pesan lebih dari 30 hari lalu
        $staleRoom = KolaborasiRoom::firstOrCreate(
            ['meeting_code' => 'DEMO-OLD1'],
            ['user_id' => $bagus->id, 'title' => 'Arsip Diskusi Semester Lalu', 'is_active' => false]
        );

        if ($staleRoom->wasRecentlyCreated) {
            $staleDate = now()->subDays(35);
            $staleRoom->forceFill(['created_at' => $staleDate, 'updated_at' => $staleDate])->save();
        }
    }
}
