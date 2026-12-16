<?php

namespace Tests\Feature\Admin;

use App\Models\AdminActivityLog;
use App\Models\User;
use App\Services\AdminMetrics;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Modules\Cloud\Models\CloudFile;
use Modules\Kalender\Models\KalenderTask;
use Modules\Kolaborasi\Models\KolaborasiMessage;
use Modules\Kolaborasi\Models\KolaborasiRoom;
use Modules\Kolaborasi\Models\KolaborasiRoomMember;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_unauthenticated_and_non_admin_users_cannot_access_admin_endpoints(): void
    {
        $regularUser = User::factory()->create(['role' => 'user']);
        $otherUser = User::factory()->create(['role' => 'user']);

        // Belum login -> 401
        $this->getJson('/api/admin/overview')->assertStatus(401);
        $this->getJson('/api/admin/users')->assertStatus(401);

        // User biasa -> 403 pada seluruh endpoint admin
        Sanctum::actingAs($regularUser);
        $this->getJson('/api/admin/overview')->assertStatus(403);
        $this->getJson('/api/admin/users')->assertStatus(403);
        $this->getJson('/api/admin/content/kalender')->assertStatus(403);
        $this->getJson('/api/admin/content/cloud')->assertStatus(403);
        $this->getJson('/api/admin/content/kolaborasi')->assertStatus(403);
        $this->getJson('/api/admin/logs')->assertStatus(403);
        $this->putJson("/api/admin/users/{$otherUser->id}/role", ['role' => 'admin'])->assertStatus(403);
        $this->deleteJson("/api/admin/users/{$otherUser->id}")->assertStatus(403);
    }

    public function test_overview_calculates_kpis_attention_features_recent_users_and_privacy_safe_activity(): void
    {
        $now = Carbon::create(2026, 12, 16, 12, 0, 0, config('app.timezone', 'UTC'));
        Carbon::setTestNow($now);

        $admin = User::factory()->create([
            'name' => 'Admin Utama',
            'role' => 'admin',
            'created_at' => $now->copy()->subDays(20),
        ]);

        // 2 pengguna baru dalam 7 hari terakhir
        $userNearFull = User::factory()->create([
            'name' => 'Budi Hampir Penuh',
            'role' => 'user',
            'created_at' => $now->copy()->subDays(2),
        ]);
        $userMemberOnly = User::factory()->create([
            'name' => 'Siti Anggota Room',
            'role' => 'user',
            'created_at' => $now->copy()->subDays(4),
        ]);

        // 1 pengguna baru pada 7 hari sebelumnya (untuk delta pengguna baru = 2 - 1 = +1)
        $userNotStarted = User::factory()->create([
            'name' => 'Dodi Belum Mulai',
            'role' => 'user',
            'created_at' => $now->copy()->subDays(10),
        ]);

        // Token aktivitas terakhir: admin (1 hari lalu), userNearFull (2 hari lalu), userNotStarted (12 hari lalu)
        $this->insertToken($admin->id, 'tok-admin', $now->copy()->subDay());
        $this->insertToken($userNearFull->id, 'tok-budi', $now->copy()->subDays(2));
        $this->insertToken($userNotStarted->id, 'tok-dodi', $now->copy()->subDays(12));

        // Cloud files: userNearFull memakai 18.5 GB (>= 90% dari 20 GB)
        $eighteenHalfGb = (int) round(18.5 * 1024 * 1024 * 1024);
        $halfGb = (int) round(0.5 * 1024 * 1024 * 1024);

        CloudFile::forceCreate([
            'user_id' => $userNearFull->id,
            'title' => 'Dataset Penelitian.zip',
            'type' => 'ZIP',
            'size_label' => '18.5 GB',
            'size_bytes' => $eighteenHalfGb,
            'created_at' => $now->copy()->subDays(1),
            'updated_at' => $now->copy()->subDays(1),
        ]);
        CloudFile::forceCreate([
            'user_id' => $admin->id,
            'title' => 'Arsip Lama.pdf',
            'type' => 'PDF',
            'size_label' => '512 MB',
            'size_bytes' => $halfGb,
            'created_at' => $now->copy()->subDays(15),
            'updated_at' => $now->copy()->subDays(15),
        ]);

        // Tugas Kalender: 2 tugas dalam 7 hari terakhir, 1 tugas pada minggu lalu
        KalenderTask::forceCreate([
            'user_id' => $userNearFull->id,
            'title' => 'RAHASIA_JUDUL_TUGAS',
            'date' => '2026-12-17',
            'time' => '09:00',
            'priority' => 'high',
            'note' => 'RAHASIA_CATATAN_TUGAS',
            'created_at' => $now->copy()->subHours(2),
            'updated_at' => $now->copy()->subHours(2),
        ]);
        KalenderTask::forceCreate([
            'user_id' => $admin->id,
            'title' => 'Tugas Minggu Ini',
            'date' => '2026-12-18',
            'priority' => 'medium',
            'created_at' => $now->copy()->subDays(3),
            'updated_at' => $now->copy()->subDays(3),
        ]);
        KalenderTask::forceCreate([
            'user_id' => $admin->id,
            'title' => 'Tugas Minggu Lalu',
            'date' => '2026-12-08',
            'priority' => 'low',
            'created_at' => $now->copy()->subDays(9),
            'updated_at' => $now->copy()->subDays(9),
        ]);

        // Room Kolaborasi:
        // 1) Room aktif baru dibuat 1 hari lalu (ada pesan baru)
        $activeRoom = KolaborasiRoom::forceCreate([
            'user_id' => $admin->id,
            'title' => 'Diskusi Skripsi',
            'meeting_code' => 'ROOM01',
            'is_active' => true,
            'created_at' => $now->copy()->subDay(),
            'updated_at' => $now->copy()->subDay(),
        ]);
        KolaborasiRoomMember::create([
            'room_id' => $activeRoom->id,
            'user_id' => $userMemberOnly->id,
            'role' => 'member',
        ]);
        KolaborasiMessage::forceCreate([
            'room_id' => $activeRoom->id,
            'user_id' => $userMemberOnly->id,
            'sender_name' => $userMemberOnly->name,
            'sender_initial' => 'S',
            'message' => 'RAHASIA_ISI_CHAT',
            'created_at' => $now->copy()->subHours(3),
            'updated_at' => $now->copy()->subHours(3),
        ]);

        // 2) Room lama tanpa pesan sama sekali (> 30 hari lalu) -> harus masuk item perhatian
        KolaborasiRoom::forceCreate([
            'user_id' => $admin->id,
            'title' => 'Room Kosong Lama',
            'meeting_code' => 'ROOM02',
            'is_active' => false,
            'created_at' => $now->copy()->subDays(40),
            'updated_at' => $now->copy()->subDays(40),
        ]);

        // 3) Room lama yang pesan terakhirnya > 30 hari lalu -> juga masuk item perhatian
        $staleMsgRoom = KolaborasiRoom::forceCreate([
            'user_id' => $admin->id,
            'title' => 'Room Pesan Usang',
            'meeting_code' => 'ROOM03',
            'is_active' => true,
            'created_at' => $now->copy()->subDays(45),
            'updated_at' => $now->copy()->subDays(45),
        ]);
        KolaborasiMessage::forceCreate([
            'room_id' => $staleMsgRoom->id,
            'user_id' => $admin->id,
            'sender_name' => $admin->name,
            'sender_initial' => 'A',
            'message' => 'Pesan lama sekali',
            'created_at' => $now->copy()->subDays(35),
            'updated_at' => $now->copy()->subDays(35),
        ]);

        Sanctum::actingAs($admin);
        $response = $this->getJson('/api/admin/overview');
        $response->assertStatus(200)->assertJsonPath('status', 'success');

        $data = $response->json('data');

        // KPI
        $this->assertSame(2, $data['kpi']['active_users']['count']);
        $this->assertSame(4, $data['kpi']['active_users']['total_users']);
        $this->assertSame(2, $data['kpi']['new_users']['count']);
        $this->assertSame(1, $data['kpi']['new_users']['previous_count']);
        $this->assertSame(1, $data['kpi']['new_users']['delta']);

        $this->assertSame($eighteenHalfGb + $halfGb, $data['kpi']['cloud_storage']['total_bytes']);
        $this->assertSame(19.0, (float) $data['kpi']['cloud_storage']['total_gb']);
        $this->assertSame($eighteenHalfGb, $data['kpi']['cloud_storage']['added_bytes_7d']);
        $this->assertSame(1, $data['kpi']['cloud_storage']['near_full_count']);

        $this->assertSame(2, $data['kpi']['active_rooms']['count']);
        $this->assertSame(3, $data['kpi']['active_rooms']['total_rooms']);
        $this->assertSame(1, $data['kpi']['active_rooms']['created_7d']);

        // Attention
        $attentionByKey = collect($data['attention'])->keyBy('key');
        $this->assertTrue($attentionByKey->has('cloud_near_full'));
        $this->assertStringContainsString('Budi Hampir Penuh', $attentionByKey['cloud_near_full']['description']);
        $this->assertStringContainsString('92,5%', $attentionByKey['cloud_near_full']['description']);

        $this->assertSame(2, $attentionByKey['stale_rooms']['count']);
        $this->assertSame(1, $attentionByKey['not_started_users']['count']); // hanya Dodi, Siti tidak karena anggota room

        // Features
        $featuresByKey = collect($data['features'])->keyBy('key');
        $this->assertSame(2, $featuresByKey['kalender']['count_7d']);
        $this->assertSame(100, $featuresByKey['kalender']['change_percent']);
        $this->assertSame(1, $featuresByKey['cloud']['count_7d']);
        $this->assertSame('new', $featuresByKey['cloud']['change_type']);
        $this->assertSame(1, $featuresByKey['kolaborasi']['count_7d']);
        $this->assertCount(7, $featuresByKey['kalender']['daily_series']);

        // Privacy pada aktivitas terbaru
        $rawBody = $response->getContent();
        $this->assertStringNotContainsString('RAHASIA_JUDUL_TUGAS', $rawBody);
        $this->assertStringNotContainsString('RAHASIA_CATATAN_TUGAS', $rawBody);
        $this->assertStringNotContainsString('RAHASIA_ISI_CHAT', $rawBody);
        $this->assertCount(5, $data['activity']);
        $this->assertSame('menambah sebuah tugas', $data['activity'][0]['action_text']);
        $this->assertNull($data['activity'][0]['target_name']);

        // Pengguna terbaru aktif (maks 4)
        $this->assertCount(4, $data['recent_users']);
        $this->assertSame($admin->id, $data['recent_users'][0]['id']);
    }

    public function test_users_endpoint_supports_search_filters_and_pagination(): void
    {
        $admin = User::factory()->create(['name' => 'Admin Satu', 'email' => 'admin1@example.com', 'role' => 'admin']);
        $nearFull = User::factory()->create(['name' => 'Rina Penuh', 'email' => 'rina@example.com', 'role' => 'user']);
        $started = User::factory()->create(['name' => 'Tono Aktif', 'email' => 'tono@example.com', 'role' => 'user']);
        $notStarted = User::factory()->create(['name' => 'Zaki Kosong', 'email' => 'zaki@example.com', 'role' => 'user']);

        CloudFile::create([
            'user_id' => $nearFull->id,
            'title' => 'Backup.tar',
            'type' => 'TAR',
            'size_label' => '18 GB',
            'size_bytes' => (int) round(AdminMetrics::CLOUD_QUOTA_BYTES * 0.9),
        ]);

        KalenderTask::create([
            'user_id' => $started->id,
            'title' => 'Tugas Tono',
            'date' => '2026-12-20',
            'priority' => 'low',
        ]);

        Sanctum::actingAs($admin);

        // Filter admin
        $adminRes = $this->getJson('/api/admin/users?filter=admin')->assertStatus(200);
        $this->assertCount(1, $adminRes->json('data.items'));
        $this->assertSame($admin->id, $adminRes->json('data.items.0.id'));

        // Filter cloud_near_full
        $nearRes = $this->getJson('/api/admin/users?filter=cloud_near_full')->assertStatus(200);
        $this->assertCount(1, $nearRes->json('data.items'));
        $this->assertSame($nearFull->id, $nearRes->json('data.items.0.id'));
        $this->assertSame(90.0, (float) $nearRes->json('data.items.0.cloud_used_percent'));

        // Filter not_started
        $notStartedRes = $this->getJson('/api/admin/users?filter=not_started')->assertStatus(200);
        $this->assertCount(1, $notStartedRes->json('data.items'));
        $this->assertSame($notStarted->id, $notStartedRes->json('data.items.0.id'));

        // Search nama/email
        $searchRes = $this->getJson('/api/admin/users?search=tono@example')->assertStatus(200);
        $this->assertCount(1, $searchRes->json('data.items'));
        $this->assertSame($started->id, $searchRes->json('data.items.0.id'));

        // Pagination
        $pageRes = $this->getJson('/api/admin/users?per_page=2&page=2')->assertStatus(200);
        $this->assertCount(2, $pageRes->json('data.items'));
        $this->assertSame(2, $pageRes->json('data.meta.current_page'));
        $this->assertSame(2, $pageRes->json('data.meta.last_page'));
        $this->assertSame(4, $pageRes->json('data.meta.total'));
    }

    public function test_content_endpoint_paginates_modules_without_leaking_notes_or_chat_text(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create(['role' => 'user']);

        KalenderTask::create([
            'user_id' => $user->id,
            'title' => 'Ujian Akhir',
            'date' => '2026-12-21',
            'priority' => 'high',
            'note' => 'CATATAN_PRIBADI_USER',
        ]);

        CloudFile::create([
            'user_id' => $user->id,
            'title' => 'Materi.pdf',
            'type' => 'PDF',
            'size_label' => '2 MB',
            'size_bytes' => 2097152,
        ]);

        $room = KolaborasiRoom::create([
            'user_id' => $user->id,
            'title' => 'Grup Belajar',
            'meeting_code' => 'GRP999',
            'is_active' => true,
        ]);
        KolaborasiRoomMember::create([
            'room_id' => $room->id,
            'user_id' => $user->id,
            'role' => 'admin',
        ]);
        KolaborasiMessage::create([
            'room_id' => $room->id,
            'user_id' => $user->id,
            'sender_name' => $user->name,
            'sender_initial' => 'U',
            'message' => 'ISI_PESAN_PRIBADI',
        ]);

        Sanctum::actingAs($admin);

        $kalRes = $this->getJson('/api/admin/content/kalender')->assertStatus(200);
        $this->assertStringNotContainsString('CATATAN_PRIBADI_USER', $kalRes->getContent());
        $this->assertArrayNotHasKey('note', $kalRes->json('data.items.0'));

        // Pencarian konten tidak boleh membocorkan atau mencari di dalam catatan/pesan pribadi
        $this->getJson('/api/admin/content/kalender?search=ujian')->assertStatus(200)->assertJsonCount(1, 'data.items');
        $this->getJson('/api/admin/content/kalender?search=CATATAN_PRIBADI')->assertStatus(200)->assertJsonCount(0, 'data.items');
        $this->getJson('/api/admin/content/kolaborasi?search=ISI_PESAN_PRIBADI')->assertStatus(200)->assertJsonCount(0, 'data.items');

        $cloudRes = $this->getJson('/api/admin/content/cloud')->assertStatus(200);
        $this->assertSame('Materi.pdf', $cloudRes->json('data.items.0.title'));

        $kolabRes = $this->getJson('/api/admin/content/kolaborasi')->assertStatus(200);
        $this->assertStringNotContainsString('ISI_PESAN_PRIBADI', $kolabRes->getContent());
        $this->assertSame(1, $kolabRes->json('data.items.0.members_count'));
        $this->assertNotNull($kolabRes->json('data.items.0.last_message_at'));

        $this->getJson('/api/admin/content/unknown')->assertStatus(404);
    }

    public function test_admin_cannot_demote_or_delete_self_or_last_admin_and_actions_are_logged(): void
    {
        $admin = User::factory()->create(['name' => 'Admin Tunggal', 'role' => 'admin']);
        $member = User::factory()->create(['name' => 'Pengguna Target', 'role' => 'user']);

        Sanctum::actingAs($admin);

        // Tidak bisa menghapus diri sendiri -> 422
        $this->deleteJson("/api/admin/users/{$admin->id}")->assertStatus(422);

        // Tidak bisa menurunkan diri sendiri / admin terakhir -> 422
        $this->putJson("/api/admin/users/{$admin->id}/role", ['role' => 'user'])->assertStatus(422);

        // Promosikan member menjadi admin kedua -> 200 dan log tercatat
        $this->putJson("/api/admin/users/{$member->id}/role", ['role' => 'admin'])
            ->assertStatus(200)
            ->assertJsonPath('data.role', 'admin');

        // Masih tidak bisa menurunkan diri sendiri meskipun ada 2 admin
        $this->putJson("/api/admin/users/{$admin->id}/role", ['role' => 'user'])->assertStatus(422);

        // Hapus member (admin kedua) -> 200 dan log tercatat dengan nama sasaran tetap ada
        $this->deleteJson("/api/admin/users/{$member->id}")->assertStatus(200);

        $this->assertDatabaseMissing('users', ['id' => $member->id]);
        $this->assertSame(2, AdminActivityLog::count());

        $logsRes = $this->getJson('/api/admin/logs')->assertStatus(200);
        $items = $logsRes->json('data.items');
        $this->assertCount(2, $items);
        $this->assertSame('delete_user', $items[0]['action']);
        $this->assertSame('Pengguna Target', $items[0]['target_name']);
        $this->assertSame('update_role', $items[1]['action']);
        $this->assertSame('user', $items[1]['meta']['old_role']);
        $this->assertSame('admin', $items[1]['meta']['new_role']);
    }

    private function insertToken(int $userId, string $name, Carbon $lastUsedAt): void
    {
        DB::table('personal_access_tokens')->insert([
            'tokenable_type' => User::class,
            'tokenable_id' => $userId,
            'name' => $name,
            'token' => hash('sha256', $name . '-' . $userId),
            'abilities' => json_encode(['*']),
            'last_used_at' => $lastUsedAt->toDateTimeString(),
            'created_at' => $lastUsedAt->toDateTimeString(),
            'updated_at' => $lastUsedAt->toDateTimeString(),
        ]);
    }
}
