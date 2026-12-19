<?php

namespace App\Services;

use App\Models\AdminActivityLog;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Modules\Cloud\Models\CloudFile;
use Modules\Kalender\Models\KalenderTask;
use Modules\Kolaborasi\Models\KolaborasiMessage;
use Modules\Kolaborasi\Models\KolaborasiRoom;

/**
 * Layanan agregasi metrik dan query baca untuk Panel Admin.
 * Menggunakan agregasi SQL dan paginasi agar controller tetap tipis.
 */
class AdminMetrics
{
    /**
     * Kuota penyimpanan Cloud per pengguna (20 GB), mengikuti CloudController::index.
     */
    public const CLOUD_QUOTA_BYTES = 20 * 1024 * 1024 * 1024;

    public const NEAR_FULL_RATIO = 0.9;

    public const PERIOD_DAYS = 7;

    public const STALE_ROOM_DAYS = 30;

    public function getNearFullThresholdBytes(): int
    {
        return (int) round(self::CLOUD_QUOTA_BYTES * self::NEAR_FULL_RATIO);
    }

    /**
     * Mengumpulkan seluruh data untuk tab Ringkasan (KPI, perhatian, fitur, pengguna aktif, aktivitas).
     */
    public function getOverview(): array
    {
        $tz = config('app.timezone', 'UTC');
        $now = Carbon::now($tz);
        $currentStart = $now->copy()->startOfDay()->subDays(self::PERIOD_DAYS - 1);
        $prevStart = $currentStart->copy()->subDays(self::PERIOD_DAYS);
        $staleCutoff = $now->copy()->subDays(self::STALE_ROOM_DAYS);

        $totalUsers = User::count();
        $activeUsersCount = (int) DB::table('personal_access_tokens')
            ->join('users', 'users.id', '=', 'personal_access_tokens.tokenable_id')
            ->where('personal_access_tokens.tokenable_type', User::class)
            ->where('personal_access_tokens.last_used_at', '>=', $currentStart->toDateTimeString())
            ->distinct()
            ->count('personal_access_tokens.tokenable_id');

        $newUsersCount = User::where('created_at', '>=', $currentStart->toDateTimeString())->count();
        $prevUsersCount = User::where('created_at', '>=', $prevStart->toDateTimeString())
            ->where('created_at', '<', $currentStart->toDateTimeString())
            ->count();

        $totalCloudBytes = (int) CloudFile::sum('size_bytes');
        $addedCloudBytes7d = (int) CloudFile::where('created_at', '>=', $currentStart->toDateTimeString())
            ->sum('size_bytes');

        $thresholdBytes = $this->getNearFullThresholdBytes();
        $nearFullQuery = DB::table('cloud_files')
            ->join('users', 'users.id', '=', 'cloud_files.user_id')
            ->select('users.id', 'users.name', DB::raw('SUM(cloud_files.size_bytes) as used_bytes'))
            ->groupBy('users.id', 'users.name')
            ->havingRaw('SUM(cloud_files.size_bytes) >= ?', [$thresholdBytes])
            ->orderByDesc('used_bytes');

        $nearFullCount = DB::query()->fromSub($nearFullQuery, 'near_full_users')->count();
        $nearFullTop = (clone $nearFullQuery)->limit(2)->get();

        $activeRoomsCount = KolaborasiRoom::where('is_active', true)->count();
        $totalRoomsCount = KolaborasiRoom::count();
        $roomsCreated7d = KolaborasiRoom::where('created_at', '>=', $currentStart->toDateTimeString())->count();

        $staleRoomsSub = DB::table('kolaborasi_rooms')
            ->leftJoin('kolaborasi_messages', 'kolaborasi_messages.room_id', '=', 'kolaborasi_rooms.id')
            ->select('kolaborasi_rooms.id')
            ->groupBy('kolaborasi_rooms.id', 'kolaborasi_rooms.created_at')
            ->havingRaw(
                'COALESCE(MAX(kolaborasi_messages.created_at), kolaborasi_rooms.created_at) < ?',
                [$staleCutoff->toDateTimeString()]
            );
        $staleRoomsCount = DB::query()->fromSub($staleRoomsSub, 'stale_rooms')->count();

        $notStartedCount = $this->applyNotStartedFilter(User::query())->count();

        $attention = [];
        if ($nearFullCount > 0) {
            $topText = $nearFullTop
                ->map(function ($row) {
                    $pct = round(((float) $row->used_bytes / self::CLOUD_QUOTA_BYTES) * 100, 1);
                    $pctStr = rtrim(rtrim(number_format($pct, 1, ',', ''), '0'), ',');

                    return "{$row->name} ({$pctStr}%)";
                })
                ->implode(', ');

            if ($nearFullCount > 2) {
                $remaining = $nearFullCount - 2;
                $topText .= ", dan {$remaining} lainnya";
            }

            $attention[] = [
                'key' => 'cloud_near_full',
                'severity' => 'important',
                'badge_label' => 'Penting',
                'count' => $nearFullCount,
                'title' => "{$nearFullCount} pengguna mendekati batas kuota Cloud",
                'description' => $topText,
                'action_label' => 'Lihat pengguna',
                'target_tab' => 'users',
                'target_filter' => 'cloud_near_full',
            ];
        }

        if ($staleRoomsCount > 0) {
            $attention[] = [
                'key' => 'stale_rooms',
                'severity' => 'info',
                'badge_label' => 'Info',
                'count' => $staleRoomsCount,
                'title' => "{$staleRoomsCount} room kolaborasi tidak aktif lebih dari 30 hari",
                'description' => 'Tidak ada pesan baru atau belum pernah dipakai selama lebih dari 30 hari.',
                'action_label' => 'Tinjau room',
                'target_tab' => 'content',
                'target_subtab' => 'kolaborasi',
            ];
        }

        if ($notStartedCount > 0) {
            $attention[] = [
                'key' => 'not_started_users',
                'severity' => 'info',
                'badge_label' => 'Info',
                'count' => $notStartedCount,
                'title' => "{$notStartedCount} pengguna belum memulai aktivitas",
                'description' => 'Pengguna non-admin tanpa tugas, file Cloud, atau keanggotaan room.',
                'action_label' => 'Lihat daftar',
                'target_tab' => 'users',
                'target_filter' => 'not_started',
            ];
        }

        $features = [
            $this->buildFeatureUsage('kalender', 'Kalender', 'tugas dibuat', KalenderTask::class, $now, $currentStart, $prevStart),
            $this->buildFeatureUsage('cloud', 'Cloud', 'file diunggah', CloudFile::class, $now, $currentStart, $prevStart),
            $this->buildFeatureUsage('kolaborasi', 'Kolaborasi', 'pesan terkirim', KolaborasiMessage::class, $now, $currentStart, $prevStart),
        ];

        $recentUsers = $this->baseUsersWithStatsQuery()
            ->orderByRaw('CASE WHEN last_active.last_active_at IS NULL THEN 1 ELSE 0 END ASC')
            ->orderByDesc('last_active.last_active_at')
            ->orderByDesc('users.created_at')
            ->limit(4)
            ->get()
            ->map(fn (User $user) => $this->serializeUserRow($user))
            ->values()
            ->all();

        $activity = $this->getRecentActivity(5);

        return [
            'period_days' => self::PERIOD_DAYS,
            'kpi' => [
                'active_users' => [
                    'count' => $activeUsersCount,
                    'total_users' => $totalUsers,
                ],
                'new_users' => [
                    'count' => $newUsersCount,
                    'previous_count' => $prevUsersCount,
                    'delta' => $newUsersCount - $prevUsersCount,
                ],
                'cloud_storage' => [
                    'total_bytes' => $totalCloudBytes,
                    'total_gb' => round($totalCloudBytes / (1024 * 1024 * 1024), 1),
                    'added_bytes_7d' => $addedCloudBytes7d,
                    'added_gb_7d' => round($addedCloudBytes7d / (1024 * 1024 * 1024), 1),
                    'near_full_count' => $nearFullCount,
                    'quota_bytes' => self::CLOUD_QUOTA_BYTES,
                ],
                'active_rooms' => [
                    'count' => $activeRoomsCount,
                    'total_rooms' => $totalRoomsCount,
                    'created_7d' => $roomsCreated7d,
                ],
            ],
            'attention' => $attention,
            'features' => $features,
            'recent_users' => $recentUsers,
            'activity' => $activity,
        ];
    }

    /**
     * Daftar pengguna berhalaman dengan pencarian, filter, aktivitas terakhir, dan pemakaian Cloud.
     */
    public function getPaginatedUsers(?string $search, ?string $filter, int $page = 1, int $perPage = 10): array
    {
        $perPage = max(1, min(50, $perPage));
        $query = $this->baseUsersWithStatsQuery();

        $trimmedSearch = trim((string) $search);
        if ($trimmedSearch !== '') {
            $like = '%' . mb_strtolower($trimmedSearch) . '%';
            $query->where(function (Builder $q) use ($like) {
                $q->whereRaw('LOWER(users.name) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(users.email) LIKE ?', [$like]);
            });
        }

        switch ($filter) {
            case 'admin':
                $query->where('users.role', 'admin');
                break;
            case 'cloud_near_full':
                $query->whereRaw('COALESCE(cloud_used.cloud_used_bytes, 0) >= ?', [$this->getNearFullThresholdBytes()]);
                break;
            case 'not_started':
                $this->applyNotStartedFilter($query);
                break;
        }

        $paginator = $query
            ->orderByDesc('users.created_at')
            ->orderByDesc('users.id')
            ->paginate($perPage, ['*'], 'page', $page);

        $items = collect($paginator->items())
            ->map(fn (User $user) => $this->serializeUserRow($user))
            ->values()
            ->all();

        return [
            'items' => $items,
            'meta' => $this->serializeMeta($paginator),
            'summary' => [
                'admin_count' => User::where('role', 'admin')->count(),
            ],
        ];
    }

    /**
     * Konten modul secara read-only dan berhalaman tanpa membocorkan isi pesan chat atau catatan tugas.
     */
    public function getContentByModule(string $module, int $page = 1, int $perPage = 10, ?string $search = null): ?array
    {
        $perPage = max(1, min(50, $perPage));
        $trimmedSearch = trim((string) $search);

        return match ($module) {
            'kalender' => $this->getKalenderContent($page, $perPage, $trimmedSearch),
            'cloud' => $this->getCloudContent($page, $perPage, $trimmedSearch),
            'kolaborasi' => $this->getKolaborasiContent($page, $perPage, $trimmedSearch),
            default => null,
        };
    }

    /**
     * Daftar log tindakan admin berhalaman.
     */
    public function getPaginatedLogs(int $page = 1, int $perPage = 10): array
    {
        $perPage = max(1, min(50, $perPage));

        $paginator = AdminActivityLog::with('admin:id,name,email')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage, ['*'], 'page', $page);

        $items = collect($paginator->items())
            ->map(function (AdminActivityLog $log) {
                $actionLabel = match ($log->action) {
                    'update_role' => 'mengubah peran',
                    'delete_user' => 'menghapus pengguna',
                    'send_announcement' => 'mengirim pesan',
                    'revoke_announcement' => 'menarik pesan',
                    default => $log->action,
                };

                return [
                    'id' => $log->id,
                    'created_at' => $log->created_at?->toIso8601String(),
                    'admin_id' => $log->admin_id,
                    'admin_name' => $log->admin?->name ?? 'Admin terhapus',
                    'action' => $log->action,
                    'action_label' => $actionLabel,
                    'target_user_id' => $log->target_user_id,
                    'target_name' => $log->target_name,
                    'meta' => $log->meta ?? [],
                ];
            })
            ->values()
            ->all();

        return [
            'items' => $items,
            'meta' => $this->serializeMeta($paginator),
        ];
    }

    private function getKalenderContent(int $page, int $perPage, string $search = ''): array
    {
        $query = KalenderTask::with('user:id,name,email')
            ->select(['id', 'user_id', 'title', 'date', 'time', 'priority', 'created_at']);

        if ($search !== '') {
            $like = '%' . mb_strtolower($search) . '%';
            $query->where(function (Builder $q) use ($like) {
                $q->whereRaw('LOWER(title) LIKE ?', [$like])
                    ->orWhereHas('user', function (Builder $uq) use ($like) {
                        $uq->whereRaw('LOWER(name) LIKE ?', [$like])
                            ->orWhereRaw('LOWER(email) LIKE ?', [$like]);
                    });
            });
        }

        $paginator = $query
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage, ['*'], 'page', $page);

        $items = collect($paginator->items())
            ->map(fn (KalenderTask $task) => [
                'id' => $task->id,
                'title' => $task->title,
                'date' => $task->date,
                'time' => $task->time,
                'priority' => $task->priority,
                'created_at' => $task->created_at?->toIso8601String(),
                'owner' => $task->user ? [
                    'id' => $task->user->id,
                    'name' => $task->user->name,
                    'email' => $task->user->email,
                ] : null,
            ])
            ->values()
            ->all();

        return [
            'module' => 'kalender',
            'items' => $items,
            'meta' => $this->serializeMeta($paginator),
        ];
    }

    private function getCloudContent(int $page, int $perPage, string $search = ''): array
    {
        $query = CloudFile::with('user:id,name,email')
            ->select(['id', 'user_id', 'title', 'type', 'size_bytes', 'size_label', 'created_at']);

        if ($search !== '') {
            $like = '%' . mb_strtolower($search) . '%';
            $query->where(function (Builder $q) use ($like) {
                $q->whereRaw('LOWER(title) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(type) LIKE ?', [$like])
                    ->orWhereHas('user', function (Builder $uq) use ($like) {
                        $uq->whereRaw('LOWER(name) LIKE ?', [$like])
                            ->orWhereRaw('LOWER(email) LIKE ?', [$like]);
                    });
            });
        }

        $paginator = $query
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage, ['*'], 'page', $page);

        $items = collect($paginator->items())
            ->map(fn (CloudFile $file) => [
                'id' => $file->id,
                'title' => $file->title,
                'type' => $file->type,
                'size_bytes' => (int) $file->size_bytes,
                'size_label' => $file->size_label,
                'created_at' => $file->created_at?->toIso8601String(),
                'owner' => $file->user ? [
                    'id' => $file->user->id,
                    'name' => $file->user->name,
                    'email' => $file->user->email,
                ] : null,
            ])
            ->values()
            ->all();

        return [
            'module' => 'cloud',
            'items' => $items,
            'meta' => $this->serializeMeta($paginator),
        ];
    }

    private function getKolaborasiContent(int $page, int $perPage, string $search = ''): array
    {
        $query = KolaborasiRoom::with('user:id,name,email')
            ->select(['id', 'user_id', 'title', 'meeting_code', 'is_active', 'created_at'])
            ->withCount('members')
            ->withMax('messages', 'created_at');

        if ($search !== '') {
            $like = '%' . mb_strtolower($search) . '%';
            $query->where(function (Builder $q) use ($like) {
                $q->whereRaw('LOWER(title) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(meeting_code) LIKE ?', [$like])
                    ->orWhereHas('user', function (Builder $uq) use ($like) {
                        $uq->whereRaw('LOWER(name) LIKE ?', [$like])
                            ->orWhereRaw('LOWER(email) LIKE ?', [$like]);
                    });
            });
        }

        $paginator = $query
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage, ['*'], 'page', $page);

        $items = collect($paginator->items())
            ->map(function (KolaborasiRoom $room) {
                $lastMessageAt = $room->messages_max_created_at
                    ? Carbon::parse($room->messages_max_created_at, config('app.timezone', 'UTC'))->toIso8601String()
                    : null;

                return [
                    'id' => $room->id,
                    'title' => $room->title,
                    'meeting_code' => $room->meeting_code,
                    'is_active' => (bool) $room->is_active,
                    'members_count' => (int) $room->members_count,
                    'last_message_at' => $lastMessageAt,
                    'created_at' => $room->created_at?->toIso8601String(),
                    'owner' => $room->user ? [
                        'id' => $room->user->id,
                        'name' => $room->user->name,
                        'email' => $room->user->email,
                    ] : null,
                ];
            })
            ->values()
            ->all();

        return [
            'module' => 'kolaborasi',
            'items' => $items,
            'meta' => $this->serializeMeta($paginator),
        ];
    }

    private function baseUsersWithStatsQuery(): Builder
    {
        $lastActiveSub = DB::table('personal_access_tokens')
            ->select('tokenable_id', DB::raw('MAX(last_used_at) as last_active_at'))
            ->where('tokenable_type', User::class)
            ->groupBy('tokenable_id');

        $cloudUsedSub = DB::table('cloud_files')
            ->select('user_id', DB::raw('SUM(size_bytes) as cloud_used_bytes'))
            ->groupBy('user_id');

        return User::query()
            ->leftJoinSub($lastActiveSub, 'last_active', 'last_active.tokenable_id', '=', 'users.id')
            ->leftJoinSub($cloudUsedSub, 'cloud_used', 'cloud_used.user_id', '=', 'users.id')
            ->select([
                'users.id',
                'users.name',
                'users.email',
                'users.role',
                'users.created_at',
                'last_active.last_active_at',
                DB::raw('COALESCE(cloud_used.cloud_used_bytes, 0) as cloud_used_bytes'),
            ]);
    }

    private function applyNotStartedFilter(Builder $query): Builder
    {
        return $query
            ->where('users.role', '!=', 'admin')
            ->whereNotExists(function (QueryBuilder $sub) {
                $sub->select(DB::raw(1))
                    ->from('kalender_tasks')
                    ->whereColumn('kalender_tasks.user_id', 'users.id');
            })
            ->whereNotExists(function (QueryBuilder $sub) {
                $sub->select(DB::raw(1))
                    ->from('cloud_files')
                    ->whereColumn('cloud_files.user_id', 'users.id');
            })
            ->whereNotExists(function (QueryBuilder $sub) {
                $sub->select(DB::raw(1))
                    ->from('kolaborasi_rooms')
                    ->whereColumn('kolaborasi_rooms.user_id', 'users.id');
            })
            ->whereNotExists(function (QueryBuilder $sub) {
                $sub->select(DB::raw(1))
                    ->from('kolaborasi_room_members')
                    ->whereColumn('kolaborasi_room_members.user_id', 'users.id');
            });
    }

    private function buildFeatureUsage(
        string $key,
        string $label,
        string $unit,
        string $modelClass,
        Carbon $now,
        Carbon $currentStart,
        Carbon $prevStart
    ): array {
        $dailyRows = $modelClass::query()
            ->selectRaw('DATE(created_at) as day_date, COUNT(*) as aggregate')
            ->where('created_at', '>=', $currentStart->toDateTimeString())
            ->groupBy('day_date')
            ->pluck('aggregate', 'day_date');

        $series = [];
        for ($offset = self::PERIOD_DAYS - 1; $offset >= 0; $offset--) {
            $dateKey = $now->copy()->subDays($offset)->format('Y-m-d');
            $series[] = (int) ($dailyRows[$dateKey] ?? 0);
        }

        $currentCount = array_sum($series);
        $prevCount = $modelClass::query()
            ->where('created_at', '>=', $prevStart->toDateTimeString())
            ->where('created_at', '<', $currentStart->toDateTimeString())
            ->count();

        if ($prevCount === 0) {
            $changeType = $currentCount > 0 ? 'new' : 'flat';
            $changePercent = $currentCount > 0 ? null : 0;
        } else {
            $changePercent = (int) round((($currentCount - $prevCount) / $prevCount) * 100);
            $changeType = $changePercent > 0 ? 'up' : ($changePercent < 0 ? 'down' : 'flat');
        }

        return [
            'key' => $key,
            'label' => $label,
            'count_7d' => $currentCount,
            'previous_count_7d' => $prevCount,
            'unit' => $unit,
            'daily_series' => $series,
            'change_type' => $changeType,
            'change_percent' => $changePercent,
        ];
    }

    private function getRecentActivity(int $limit): array
    {
        $events = collect();

        User::select(['id', 'name', 'created_at'])
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get()
            ->each(function (User $user) use ($events) {
                $events->push([
                    'id' => 'user-' . $user->id,
                    'type' => 'user_registered',
                    'actor_name' => $user->name,
                    'action_text' => 'mendaftar',
                    'target_name' => null,
                    'created_at' => $user->created_at?->toIso8601String(),
                    'sort_ts' => $user->created_at?->getTimestamp() ?? 0,
                ]);
            });

        CloudFile::with('user:id,name')
            ->select(['id', 'user_id', 'title', 'created_at'])
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get()
            ->each(function (CloudFile $file) use ($events) {
                $events->push([
                    'id' => 'cloud-' . $file->id,
                    'type' => 'file_uploaded',
                    'actor_name' => $file->user?->name ?? 'Pengguna',
                    'action_text' => 'mengunggah file',
                    'target_name' => $file->title,
                    'created_at' => $file->created_at?->toIso8601String(),
                    'sort_ts' => $file->created_at?->getTimestamp() ?? 0,
                ]);
            });

        KolaborasiRoom::with('user:id,name')
            ->select(['id', 'user_id', 'title', 'created_at'])
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get()
            ->each(function (KolaborasiRoom $room) use ($events) {
                $events->push([
                    'id' => 'room-' . $room->id,
                    'type' => 'room_created',
                    'actor_name' => $room->user?->name ?? 'Pengguna',
                    'action_text' => 'membuat room',
                    'target_name' => $room->title,
                    'created_at' => $room->created_at?->toIso8601String(),
                    'sort_ts' => $room->created_at?->getTimestamp() ?? 0,
                ]);
            });

        // Privasi: judul dan catatan tugas tidak pernah ditampilkan di aktivitas admin.
        KalenderTask::with('user:id,name')
            ->select(['id', 'user_id', 'created_at'])
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get()
            ->each(function (KalenderTask $task) use ($events) {
                $events->push([
                    'id' => 'task-' . $task->id,
                    'type' => 'task_created',
                    'actor_name' => $task->user?->name ?? 'Pengguna',
                    'action_text' => 'menambah sebuah tugas',
                    'target_name' => null,
                    'created_at' => $task->created_at?->toIso8601String(),
                    'sort_ts' => $task->created_at?->getTimestamp() ?? 0,
                ]);
            });

        return $events
            ->sortByDesc('sort_ts')
            ->take($limit)
            ->map(function (array $item) {
                unset($item['sort_ts']);

                return $item;
            })
            ->values()
            ->all();
    }

    private function serializeUserRow(User $user): array
    {
        $usedBytes = (int) ($user->cloud_used_bytes ?? 0);
        $usedPercent = round(($usedBytes / self::CLOUD_QUOTA_BYTES) * 100, 1);
        $lastActiveAt = $user->last_active_at
            ? Carbon::parse($user->last_active_at, config('app.timezone', 'UTC'))->toIso8601String()
            : null;

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'created_at' => $user->created_at?->toIso8601String(),
            'last_active_at' => $lastActiveAt,
            'cloud_used_bytes' => $usedBytes,
            'cloud_used_percent' => $usedPercent,
        ];
    }

    private function serializeMeta(LengthAwarePaginator $paginator): array
    {
        return [
            'current_page' => $paginator->currentPage(),
            'last_page' => $paginator->lastPage(),
            'per_page' => $paginator->perPage(),
            'total' => $paginator->total(),
        ];
    }
}
