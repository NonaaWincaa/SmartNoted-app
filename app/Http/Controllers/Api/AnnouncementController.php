<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAnnouncementRequest;
use App\Models\AdminActivityLog;
use App\Models\Announcement;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Controller khusus Admin untuk mengirim, melihat riwayat, dan menarik pesan/pengumuman.
 */
class AnnouncementController extends Controller
{
    private const NOTIFICATION_TYPE = 'App\\Notifications\\AdminAnnouncementNotification';

    private const FANOUT_CHUNK_SIZE = 500;

    /**
     * Daftar riwayat pesan admin berhalaman beserta jumlah penerima dan jumlah terbaca.
     */
    public function index(Request $request): JsonResponse
    {
        $page = max(1, (int) $request->query('page', 1));
        $perPage = max(1, min(50, (int) $request->query('per_page', 10)));

        $readCountSub = DB::table('notifications')
            ->select('announcement_id', DB::raw('COUNT(*) as read_count'))
            ->whereNotNull('announcement_id')
            ->whereNotNull('read_at')
            ->groupBy('announcement_id');

        $paginator = Announcement::query()
            ->with('admin:id,name,email')
            ->leftJoinSub($readCountSub, 'reads', 'reads.announcement_id', '=', 'announcements.id')
            ->select([
                'announcements.*',
                DB::raw('COALESCE(reads.read_count, 0) as read_count'),
            ])
            ->orderByDesc('announcements.created_at')
            ->orderByDesc('announcements.id')
            ->paginate($perPage, ['*'], 'page', $page);

        $now = Carbon::now();

        $items = collect($paginator->items())
            ->map(function (Announcement $row) use ($now) {
                $status = 'active';
                if ($row->revoked_at !== null) {
                    $status = 'revoked';
                } elseif ($row->expires_at !== null && $row->expires_at->lessThanOrEqualTo($now)) {
                    $status = 'expired';
                }

                return [
                    'id' => $row->id,
                    'admin_id' => $row->admin_id,
                    'admin_name' => $row->admin?->name ?? 'Admin terhapus',
                    'type' => $row->type,
                    'title' => $row->title,
                    'body' => $row->body,
                    'level' => $row->level,
                    'audience' => $row->audience,
                    'audience_value' => $row->audience_value,
                    'recipients_count' => (int) $row->recipients_count,
                    'read_count' => (int) ($row->read_count ?? 0),
                    'status' => $status,
                    'expires_at' => $row->expires_at?->toIso8601String(),
                    'revoked_at' => $row->revoked_at?->toIso8601String(),
                    'created_at' => $row->created_at?->toIso8601String(),
                ];
            })
            ->values()
            ->all();

        $roleCounts = User::query()
            ->select('role', DB::raw('COUNT(*) as total'))
            ->groupBy('role')
            ->pluck('total', 'role');

        $adminCount = (int) ($roleCounts['admin'] ?? 0);
        $userCount = (int) ($roleCounts['user'] ?? 0);

        return response()->json([
            'status' => 'success',
            'data' => [
                'items' => $items,
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'last_page' => $paginator->lastPage(),
                    'per_page' => $paginator->perPage(),
                    'total' => $paginator->total(),
                ],
                'summary' => [
                    'total_users' => $adminCount + $userCount,
                    'admin_count' => $adminCount,
                    'user_count' => $userCount,
                ],
            ],
        ]);
    }

    /**
     * Membuat pesan baru dan melakukan fan-out bulk insert ke tabel notifications.
     */
    public function store(StoreAnnouncementRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $admin = $request->user();

        $audienceValue = match ($validated['audience']) {
            'role' => array_values(array_unique($validated['audience_value'] ?? [])),
            'users' => array_values(array_unique(array_map('intval', $validated['audience_value'] ?? []))),
            default => null,
        };

        $targetQuery = $this->buildAudienceQuery($validated['audience'], $audienceValue);
        $estimatedCount = (clone $targetQuery)->count();

        if ($estimatedCount === 0) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tidak ada pengguna yang cocok dengan target penerima.',
            ], 422);
        }

        $expiresAt = ! empty($validated['expires_at'])
            ? Carbon::parse($validated['expires_at'])
            : null;

        $announcement = DB::transaction(function () use ($admin, $validated, $audienceValue, $targetQuery, $expiresAt): Announcement {
            $record = Announcement::create([
                'admin_id' => $admin->id,
                'type' => $validated['type'],
                'title' => $validated['title'],
                'body' => $validated['body'],
                'level' => $validated['level'],
                'audience' => $validated['audience'],
                'audience_value' => $audienceValue,
                'recipients_count' => 0,
                'expires_at' => $expiresAt,
            ]);

            $now = Carbon::now();
            $payload = json_encode([
                'announcement_id' => $record->id,
                'kind' => $record->type,
                'level' => $record->level,
                'title' => $record->title,
                'body' => $record->body,
                'admin_name' => $admin->name,
                'expires_at' => $record->expires_at?->toIso8601String(),
            ], JSON_UNESCAPED_UNICODE);

            $sentCount = 0;

            (clone $targetQuery)
                ->select('id')
                ->orderBy('id')
                ->chunkById(self::FANOUT_CHUNK_SIZE, function ($users) use ($record, $payload, $now, &$sentCount): void {
                    $rows = [];
                    foreach ($users as $user) {
                        $rows[] = [
                            'id' => (string) Str::uuid(),
                            'type' => self::NOTIFICATION_TYPE,
                            'notifiable_type' => User::class,
                            'notifiable_id' => $user->id,
                            'announcement_id' => $record->id,
                            'data' => $payload,
                            'read_at' => null,
                            'created_at' => $now,
                            'updated_at' => $now,
                        ];
                    }

                    if (! empty($rows)) {
                        DB::table('notifications')->insert($rows);
                        $sentCount += count($rows);
                    }
                });

            $record->update(['recipients_count' => $sentCount]);

            AdminActivityLog::create([
                'admin_id' => $admin->id,
                'action' => 'send_announcement',
                'target_user_id' => null,
                'target_name' => $record->title,
                'meta' => [
                    'announcement_id' => $record->id,
                    'type' => $record->type,
                    'level' => $record->level,
                    'audience' => $record->audience,
                    'recipients_count' => $sentCount,
                ],
            ]);

            return $record->fresh();
        });

        return response()->json([
            'status' => 'success',
            'message' => "Pesan berhasil dikirim ke {$announcement->recipients_count} pengguna.",
            'data' => [
                'id' => $announcement->id,
                'admin_id' => $announcement->admin_id,
                'admin_name' => $admin->name,
                'type' => $announcement->type,
                'title' => $announcement->title,
                'body' => $announcement->body,
                'level' => $announcement->level,
                'audience' => $announcement->audience,
                'audience_value' => $announcement->audience_value,
                'recipients_count' => (int) $announcement->recipients_count,
                'read_count' => 0,
                'status' => 'active',
                'expires_at' => $announcement->expires_at?->toIso8601String(),
                'revoked_at' => null,
                'created_at' => $announcement->created_at?->toIso8601String(),
            ],
        ], 201);
    }

    /**
     * Menarik kembali pesan agar tidak lagi muncul di lonceng notifikasi pengguna.
     */
    public function revoke(Request $request, int $id): JsonResponse
    {
        return DB::transaction(function () use ($request, $id): JsonResponse {
            $announcement = Announcement::findOrFail($id);

            if ($announcement->revoked_at === null) {
                $announcement->update(['revoked_at' => Carbon::now()]);

                AdminActivityLog::create([
                    'admin_id' => $request->user()->id,
                    'action' => 'revoke_announcement',
                    'target_user_id' => null,
                    'target_name' => $announcement->title,
                    'meta' => [
                        'announcement_id' => $announcement->id,
                        'type' => $announcement->type,
                        'level' => $announcement->level,
                        'recipients_count' => (int) $announcement->recipients_count,
                    ],
                ]);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Pesan berhasil ditarik.',
                'data' => [
                    'id' => $announcement->id,
                    'status' => 'revoked',
                    'revoked_at' => $announcement->revoked_at?->toIso8601String(),
                ],
            ]);
        });
    }

    private function buildAudienceQuery(string $audience, ?array $audienceValue): Builder
    {
        $query = User::query();

        return match ($audience) {
            'role' => $query->whereIn('role', $audienceValue ?? []),
            'users' => $query->whereIn('id', $audienceValue ?? []),
            default => $query,
        };
    }
}
