<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Cloud\Models\CloudFile;
use Modules\Kalender\Models\KalenderTask;
use Modules\Kolaborasi\Models\KolaborasiMessage;
use Modules\Kolaborasi\Models\KolaborasiRoom;

/**
 * Controller khusus Admin untuk memantau statistik, mengelola user, dan moderasi modul.
 */
class AdminController extends Controller
{
    /**
     * Mengambil statistik keseluruhan aplikasi lintas seluruh pengguna.
     */
    public function stats(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => [
                'total_users' => User::count(),
                'total_admins' => User::where('role', 'admin')->count(),
                'total_tasks' => KalenderTask::count(),
                'total_files' => CloudFile::count(),
                'total_rooms' => KolaborasiRoom::count(),
                'total_messages' => KolaborasiMessage::count(),
            ],
        ]);
    }

    /**
     * Menampilkan daftar seluruh pengguna.
     */
    public function users(): JsonResponse
    {
        $users = User::orderBy('created_at', 'desc')->get();

        return response()->json([
            'status' => 'success',
            'data' => $users,
        ]);
    }

    /**
     * Mengubah role pengguna (admin / user).
     */
    public function updateUserRole(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'role' => 'required|in:admin,user',
        ]);

        $user = User::findOrFail($id);
        $user->update(['role' => $validated['role']]);

        return response()->json([
            'status' => 'success',
            'message' => 'Role pengguna berhasil diperbarui.',
            'data' => $user,
        ]);
    }

    /**
     * Menghapus pengguna berdasarkan ID (kecuali diri sendiri).
     */
    public function deleteUser(Request $request, int $id): JsonResponse
    {
        if ($request->user()->id === $id) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tidak dapat menghapus akun sendiri.',
            ], 400);
        }

        $user = User::findOrFail($id);
        $user->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Pengguna berhasil dihapus.',
        ]);
    }

    /**
     * Mengambil seluruh data lintas user dari modul Kalender, Cloud, dan Kolaborasi.
     */
    public function modulesData(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => [
                'kalender' => KalenderTask::with('user:id,name,email')->latest()->get(),
                'cloud' => CloudFile::with('user:id,name,email')->latest()->get(),
                'kolaborasi' => KolaborasiRoom::with('user:id,name,email')->latest()->get(),
            ],
        ]);
    }
}
