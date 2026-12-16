<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AdminActivityLog;
use App\Models\User;
use App\Services\AdminMetrics;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Modules\Cloud\Models\CloudFile;
use Modules\Kalender\Models\KalenderTask;
use Modules\Kolaborasi\Models\KolaborasiMessage;
use Modules\Kolaborasi\Models\KolaborasiRoom;

/**
 * Controller khusus Admin untuk memantau statistik, mengelola pengguna, dan moderasi modul.
 */
class AdminController extends Controller
{
    public function __construct(private readonly AdminMetrics $metrics)
    {
    }

    /**
     * Endpoint terpadu untuk tab Ringkasan pada Panel Admin.
     */
    public function overview(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => $this->metrics->getOverview(),
        ]);
    }

    /**
     * Mengambil statistik keseluruhan aplikasi (endpoint lama, dipertahankan hingga migrasi UI selesai).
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
     * Menampilkan daftar pengguna berhalaman dengan pencarian, filter, aktivitas terakhir, dan pemakaian Cloud.
     */
    public function users(Request $request): JsonResponse
    {
        $search = $request->query('search');
        $filter = $request->query('filter', 'all');
        $page = max(1, (int) $request->query('page', 1));
        $perPage = max(1, min(50, (int) $request->query('per_page', 10)));

        return response()->json([
            'status' => 'success',
            'data' => $this->metrics->getPaginatedUsers($search, $filter, $page, $perPage),
        ]);
    }

    /**
     * Menampilkan daftar konten modul (kalender, cloud, kolaborasi) secara read-only dan berhalaman.
     */
    public function content(Request $request, string $module): JsonResponse
    {
        $page = max(1, (int) $request->query('page', 1));
        $perPage = max(1, min(50, (int) $request->query('per_page', 10)));

        $data = $this->metrics->getContentByModule($module, $page, $perPage);
        if ($data === null) {
            return response()->json([
                'status' => 'error',
                'message' => 'Modul tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => $data,
        ]);
    }

    /**
     * Menampilkan log aktivitas tindakan admin secara berhalaman.
     */
    public function logs(Request $request): JsonResponse
    {
        $page = max(1, (int) $request->query('page', 1));
        $perPage = max(1, min(50, (int) $request->query('per_page', 10)));

        return response()->json([
            'status' => 'success',
            'data' => $this->metrics->getPaginatedLogs($page, $perPage),
        ]);
    }

    /**
     * Mengubah role pengguna (admin / user) dengan perlindungan diri sendiri & admin terakhir.
     */
    public function updateUserRole(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'role' => 'required|in:admin,user',
        ]);

        return DB::transaction(function () use ($request, $id, $validated): JsonResponse {
            $user = User::findOrFail($id);
            $newRole = $validated['role'];

            if ($request->user()->id === $id && $newRole !== 'admin') {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Anda tidak dapat menurunkan peran akun Anda sendiri.',
                ], 422);
            }

            if ($user->role === 'admin' && $newRole !== 'admin') {
                $adminCount = User::where('role', 'admin')->count();
                if ($adminCount <= 1) {
                    return response()->json([
                        'status' => 'error',
                        'message' => 'Tidak dapat menurunkan peran admin terakhir.',
                    ], 422);
                }
            }

            $oldRole = $user->role;
            if ($oldRole !== $newRole) {
                $user->update(['role' => $newRole]);

                AdminActivityLog::create([
                    'admin_id' => $request->user()->id,
                    'action' => 'update_role',
                    'target_user_id' => $user->id,
                    'target_name' => $user->name,
                    'meta' => [
                        'old_role' => $oldRole,
                        'new_role' => $newRole,
                        'target_email' => $user->email,
                    ],
                ]);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Role pengguna berhasil diperbarui.',
                'data' => $user->fresh(),
            ]);
        });
    }

    /**
     * Menghapus pengguna berdasarkan ID dengan perlindungan diri sendiri & admin terakhir.
     */
    public function deleteUser(Request $request, int $id): JsonResponse
    {
        if ($request->user()->id === $id) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tidak dapat menghapus akun Anda sendiri.',
            ], 422);
        }

        return DB::transaction(function () use ($request, $id): JsonResponse {
            $user = User::findOrFail($id);

            if ($user->role === 'admin') {
                $adminCount = User::where('role', 'admin')->count();
                if ($adminCount <= 1) {
                    return response()->json([
                        'status' => 'error',
                        'message' => 'Tidak dapat menghapus admin terakhir.',
                    ], 422);
                }
            }

            $targetId = $user->id;
            $targetName = $user->name;
            $targetEmail = $user->email;
            $targetRole = $user->role;

            $user->tokens()->delete();
            $user->delete();

            AdminActivityLog::create([
                'admin_id' => $request->user()->id,
                'action' => 'delete_user',
                'target_user_id' => $targetId,
                'target_name' => $targetName,
                'meta' => [
                    'role' => $targetRole,
                    'target_email' => $targetEmail,
                ],
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Pengguna berhasil dihapus.',
            ]);
        });
    }

    /**
     * Mengambil seluruh data lintas user dari modul Kalender, Cloud, dan Kolaborasi (endpoint lama).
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
