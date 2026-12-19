<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Endpoint notifikasi pengguna (hanya milik user yang sedang login).
 */
class NotificationController extends Controller
{
    /**
     * Daftar notifikasi aktif berhalaman beserta jumlah belum dibaca.
     */
    public function index(Request $request): JsonResponse
    {
        $userId = (int) $request->user()->id;
        $page = max(1, (int) $request->query('page', 1));
        $perPage = max(1, min(50, (int) $request->query('per_page', 20)));
        $now = Carbon::now();

        $baseQuery = $this->activeUserNotificationsQuery($userId, $now);

        $unreadCount = (clone $baseQuery)
            ->whereNull('notifications.read_at')
            ->count();

        $paginator = (clone $baseQuery)
            ->select([
                'notifications.id',
                'notifications.type',
                'notifications.announcement_id',
                'notifications.data',
                'notifications.read_at',
                'notifications.created_at',
            ])
            ->orderByDesc('notifications.created_at')
            ->orderByDesc('notifications.id')
            ->paginate($perPage, ['*'], 'page', $page);

        $items = collect($paginator->items())
            ->map(function (object $row) {
                $decoded = is_string($row->data) ? json_decode($row->data, true) : (array) $row->data;
                if (! is_array($decoded)) {
                    $decoded = [];
                }

                return [
                    'id' => $row->id,
                    'announcement_id' => $row->announcement_id,
                    'kind' => $decoded['kind'] ?? 'pengumuman',
                    'level' => $decoded['level'] ?? 'info',
                    'title' => $decoded['title'] ?? '',
                    'body' => $decoded['body'] ?? ($decoded['text'] ?? ''),
                    'admin_name' => $decoded['admin_name'] ?? null,
                    'expires_at' => $decoded['expires_at'] ?? null,
                    'read_at' => $row->read_at ? Carbon::parse($row->read_at)->toIso8601String() : null,
                    'created_at' => $row->created_at ? Carbon::parse($row->created_at)->toIso8601String() : null,
                ];
            })
            ->values()
            ->all();

        return response()->json([
            'status' => 'success',
            'data' => [
                'items' => $items,
                'unread_count' => (int) $unreadCount,
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'last_page' => $paginator->lastPage(),
                    'per_page' => $paginator->perPage(),
                    'total' => $paginator->total(),
                ],
            ],
        ]);
    }

    /**
     * Menandai satu notifikasi milik pengguna sebagai telah dibaca.
     */
    public function markRead(Request $request, string $id): JsonResponse
    {
        $userId = (int) $request->user()->id;
        $now = Carbon::now();

        $notification = $this->activeUserNotificationsQuery($userId, $now)
            ->where('notifications.id', $id)
            ->select(['notifications.id', 'notifications.read_at'])
            ->first();

        if (! $notification) {
            return response()->json([
                'status' => 'error',
                'message' => 'Notifikasi tidak ditemukan.',
            ], 404);
        }

        if ($notification->read_at === null) {
            DB::table('notifications')
                ->where('id', $id)
                ->where('notifiable_type', User::class)
                ->where('notifiable_id', $userId)
                ->update([
                    'read_at' => $now,
                    'updated_at' => $now,
                ]);
        }

        $unreadCount = $this->activeUserNotificationsQuery($userId, $now)
            ->whereNull('notifications.read_at')
            ->count();

        return response()->json([
            'status' => 'success',
            'message' => 'Notifikasi ditandai sudah dibaca.',
            'data' => [
                'id' => $id,
                'read_at' => $notification->read_at
                    ? Carbon::parse($notification->read_at)->toIso8601String()
                    : $now->toIso8601String(),
                'unread_count' => (int) $unreadCount,
            ],
        ]);
    }

    /**
     * Menandai seluruh notifikasi aktif milik pengguna sebagai telah dibaca.
     */
    public function markAllRead(Request $request): JsonResponse
    {
        $userId = (int) $request->user()->id;
        $now = Carbon::now();

        $ids = $this->activeUserNotificationsQuery($userId, $now)
            ->whereNull('notifications.read_at')
            ->pluck('notifications.id');

        $updatedCount = 0;
        if ($ids->isNotEmpty()) {
            $updatedCount = DB::table('notifications')
                ->whereIn('id', $ids->all())
                ->where('notifiable_type', User::class)
                ->where('notifiable_id', $userId)
                ->update([
                    'read_at' => $now,
                    'updated_at' => $now,
                ]);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Semua notifikasi ditandai sudah dibaca.',
            'data' => [
                'updated_count' => (int) $updatedCount,
                'unread_count' => 0,
            ],
        ]);
    }

    /**
     * Query notifikasi aktif milik user tertentu (mengecualikan pesan ditarik atau kedaluwarsa).
     */
    private function activeUserNotificationsQuery(int $userId, Carbon $now): Builder
    {
        return DB::table('notifications')
            ->leftJoin('announcements', 'announcements.id', '=', 'notifications.announcement_id')
            ->where('notifications.notifiable_type', User::class)
            ->where('notifications.notifiable_id', $userId)
            ->where(function (Builder $query) use ($now): void {
                $query->whereNull('notifications.announcement_id')
                    ->orWhere(function (Builder $active) use ($now): void {
                        $active->whereNull('announcements.revoked_at')
                            ->where(function (Builder $exp) use ($now): void {
                                $exp->whereNull('announcements.expires_at')
                                    ->orWhere('announcements.expires_at', '>', $now);
                            });
                    });
            });
    }
}
