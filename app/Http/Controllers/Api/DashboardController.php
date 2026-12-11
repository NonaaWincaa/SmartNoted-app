<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Cloud\Models\CloudFile;
use Modules\Kalender\Models\KalenderTask;
use Modules\Kolaborasi\Models\KolaborasiRoom;

class DashboardController extends Controller
{
    public function homeSummary(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'app_name' => 'Smart Noted',
            'tagline' => 'Catat, Kelola, dan Kolaborasi Lebih Cerdas.',
            'features' => [
                ['title' => 'Kalender Tugas', 'description' => 'Atur jadwal dan tenggat waktu tugas dengan mudah.'],
                ['title' => 'Ruang Cloud', 'description' => 'Simpan dan akses file belajarmu kapan saja.'],
                ['title' => 'Ruang Kolaborasi', 'description' => 'Diskusi dan rapat video terintegrasi.'],
                ['title' => 'Scan Tulisan Tangan', 'description' => 'Ubah catatan tulisan tangan menjadi teks digital.'],
            ],
        ]);
    }

    public function dashboardSummary(Request $request): JsonResponse
    {
        $userId = $request->user()->id;

        return response()->json([
            'status' => 'success',
            'user' => $request->user(),
            'stats' => [
                'total_tasks' => KalenderTask::where('user_id', $userId)->count(),
                'total_files' => CloudFile::where('user_id', $userId)->count(),
                'active_rooms' => KolaborasiRoom::where('is_active', true)->count(),
            ],
            'notifications' => [
                ['id' => 1, 'text' => 'Arief mengundang Anda ke Room Matematika.', 'time' => '5 menit yang lalu'],
                ['id' => 2, 'text' => 'Tugas Fisika besok sudah jatuh tempo!', 'time' => '2 jam yang lalu'],
            ],
        ]);
    }
}
