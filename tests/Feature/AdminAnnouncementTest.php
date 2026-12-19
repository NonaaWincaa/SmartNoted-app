<?php

namespace Tests\Feature;

use App\Models\AdminActivityLog;
use App\Models\Announcement;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminAnnouncementTest extends TestCase
{
    use RefreshDatabase;

    private function createAdmin(): User
    {
        return User::factory()->create(['role' => 'admin']);
    }

    private function createUser(): User
    {
        return User::factory()->create(['role' => 'user']);
    }

    public function test_unauthenticated_cannot_access_announcements_or_notifications(): void
    {
        $this->getJson('/api/admin/announcements')->assertStatus(401);
        $this->postJson('/api/admin/announcements', [])->assertStatus(401);
        $this->getJson('/api/notifications')->assertStatus(401);
        $this->postJson('/api/notifications/read-all')->assertStatus(401);
    }

    public function test_non_admin_gets_403_on_admin_announcement_endpoints(): void
    {
        $user = $this->createUser();
        Sanctum::actingAs($user);

        $announcement = Announcement::create([
            'admin_id' => $this->createAdmin()->id,
            'type' => 'pengumuman',
            'title' => 'Test',
            'body' => 'Body',
            'level' => 'info',
            'audience' => 'all',
            'recipients_count' => 0,
        ]);

        $this->getJson('/api/admin/announcements')->assertStatus(403);
        $this->postJson('/api/admin/announcements', [
            'type' => 'pengumuman',
            'title' => 'Halo',
            'body' => 'Isi pesan',
            'level' => 'info',
            'audience' => 'all',
        ])->assertStatus(403);
        $this->patchJson("/api/admin/announcements/{$announcement->id}/revoke")->assertStatus(403);
        $this->deleteJson("/api/admin/announcements/{$announcement->id}")->assertStatus(403);
    }

    public function test_validation_rejects_invalid_payloads_and_html_only_text(): void
    {
        Sanctum::actingAs($this->createAdmin());

        $this->postJson('/api/admin/announcements', [
            'type' => 'invalid_type',
            'title' => str_repeat('a', 121),
            'body' => str_repeat('b', 1001),
            'level' => 'critical',
            'audience' => 'role',
            'audience_value' => [],
            'expires_at' => Carbon::now()->subHour()->toIso8601String(),
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'type',
                'title',
                'body',
                'level',
                'audience_value',
                'expires_at',
            ]);

        $this->postJson('/api/admin/announcements', [
            'type' => 'saran',
            'title' => '<script>alert(1)</script>',
            'body' => '<b></b>',
            'level' => 'info',
            'audience' => 'all',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['title', 'body']);
    }

    public function test_strips_html_tags_and_fans_out_to_all_users(): void
    {
        $admin = $this->createAdmin();
        $user1 = $this->createUser();
        $user2 = $this->createUser();

        Sanctum::actingAs($admin);

        $response = $this->postJson('/api/admin/announcements', [
            'type' => 'pengumuman',
            'title' => '<b>Maintenance</b> <script>alert(1)</script>Server',
            'body' => '<p>Sistem akan <strong>berhenti</strong> sementara.</p>',
            'level' => 'info',
            'audience' => 'all',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.recipients_count', 3)
            ->assertJsonPath('data.title', 'Maintenance Server')
            ->assertJsonPath('data.body', 'Sistem akan berhenti sementara.');

        $this->assertSame(3, DB::table('notifications')->count());
        $this->assertDatabaseHas('admin_activity_logs', [
            'admin_id' => $admin->id,
            'action' => 'send_announcement',
            'target_name' => 'Maintenance Server',
        ]);

        Sanctum::actingAs($user1);
        $this->getJson('/api/notifications')
            ->assertOk()
            ->assertJsonPath('data.unread_count', 1)
            ->assertJsonPath('data.items.0.title', 'Maintenance Server');

        Sanctum::actingAs($user2);
        $this->getJson('/api/notifications')
            ->assertOk()
            ->assertJsonPath('data.unread_count', 1);
    }

    public function test_fan_out_by_role_and_specific_users_counts_accurately(): void
    {
        $admin = $this->createAdmin();
        $user1 = $this->createUser();
        $user2 = $this->createUser();
        $this->createUser();

        Sanctum::actingAs($admin);

        // Kirim hanya ke role 'user' (3 user, admin tidak termasuk)
        $this->postJson('/api/admin/announcements', [
            'type' => 'saran',
            'title' => 'Tips Belajar',
            'body' => 'Gunakan fitur Kalender setiap pagi.',
            'level' => 'info',
            'audience' => 'role',
            'audience_value' => ['user'],
        ])
            ->assertStatus(201)
            ->assertJsonPath('data.recipients_count', 3);

        // Kirim hanya ke 2 user tertentu
        $this->postJson('/api/admin/announcements', [
            'type' => 'pemberitahuan',
            'title' => 'Kuota Hampir Penuh',
            'body' => 'Segera bersihkan file tidak terpakai.',
            'level' => 'penting',
            'audience' => 'users',
            'audience_value' => [$user1->id, $user2->id],
        ])
            ->assertStatus(201)
            ->assertJsonPath('data.recipients_count', 2);

        $this->assertSame(5, DB::table('notifications')->count());

        // Admin tidak menerima kedua pesan tersebut
        $this->getJson('/api/notifications')
            ->assertOk()
            ->assertJsonPath('data.unread_count', 0);
    }

    public function test_user_can_only_read_own_notifications_and_read_all_works(): void
    {
        $admin = $this->createAdmin();
        $user1 = $this->createUser();
        $user2 = $this->createUser();

        Sanctum::actingAs($admin);
        $this->postJson('/api/admin/announcements', [
            'type' => 'pengumuman',
            'title' => 'Info Pertama',
            'body' => 'Isi pertama',
            'level' => 'info',
            'audience' => 'users',
            'audience_value' => [$user1->id, $user2->id],
        ])->assertStatus(201);

        $this->postJson('/api/admin/announcements', [
            'type' => 'saran',
            'title' => 'Info Kedua',
            'body' => 'Isi kedua',
            'level' => 'info',
            'audience' => 'users',
            'audience_value' => [$user1->id],
        ])->assertStatus(201);

        $user1NotifId = DB::table('notifications')
            ->where('notifiable_id', $user1->id)
            ->value('id');

        // User2 tidak boleh menandai notifikasi milik User1
        Sanctum::actingAs($user2);
        $this->postJson("/api/notifications/{$user1NotifId}/read")->assertStatus(404);
        $this->assertNull(DB::table('notifications')->where('id', $user1NotifId)->value('read_at'));

        // User1 menandai satu dibaca lalu read-all
        Sanctum::actingAs($user1);
        $this->postJson("/api/notifications/{$user1NotifId}/read")
            ->assertOk()
            ->assertJsonPath('data.unread_count', 1);

        $this->postJson('/api/notifications/read-all')
            ->assertOk()
            ->assertJsonPath('data.unread_count', 0)
            ->assertJsonPath('data.updated_count', 1);

        // User2 masih memiliki 1 notifikasi belum dibaca
        Sanctum::actingAs($user2);
        $this->getJson('/api/notifications')
            ->assertOk()
            ->assertJsonPath('data.unread_count', 1);

        // Riwayat admin menampilkan read_count akurat (2 dibaca oleh user1 pada pesan pertama? cek per pesan)
        Sanctum::actingAs($admin);
        $history = $this->getJson('/api/admin/announcements')->assertOk();
        $this->assertSame(1, $history->json('data.summary.admin_count'));
        $this->assertSame(2, $history->json('data.summary.user_count'));
        $this->assertSame(3, $history->json('data.summary.total_users'));

        $items = collect($history->json('data.items'))->keyBy('title');
        $this->assertSame(1, $items['Info Pertama']['read_count']);
        $this->assertSame(2, $items['Info Pertama']['recipients_count']);
        $this->assertSame(1, $items['Info Kedua']['read_count']);
        $this->assertSame(1, $items['Info Kedua']['recipients_count']);
    }

    public function test_revoked_and_expired_announcements_do_not_appear_for_users(): void
    {
        $admin = $this->createAdmin();
        $user = $this->createUser();

        Sanctum::actingAs($admin);

        // 1. Pesan aktif lalu ditarik
        $created = $this->postJson('/api/admin/announcements', [
            'type' => 'pemberitahuan',
            'title' => 'Akan Ditarik',
            'body' => 'Ini akan ditarik admin.',
            'level' => 'penting',
            'audience' => 'users',
            'audience_value' => [$user->id],
        ])->assertStatus(201);

        $announcementId = $created->json('data.id');

        $this->patchJson("/api/admin/announcements/{$announcementId}/revoke")
            ->assertOk()
            ->assertJsonPath('data.status', 'revoked');

        $this->assertDatabaseHas('admin_activity_logs', [
            'admin_id' => $admin->id,
            'action' => 'revoke_announcement',
            'target_name' => 'Akan Ditarik',
        ]);

        // 2. Pesan kedaluwarsa (dibuat lewat DB agar melewati rule after:now)
        $expired = Announcement::create([
            'admin_id' => $admin->id,
            'type' => 'pengumuman',
            'title' => 'Sudah Kedaluwarsa',
            'body' => 'Tidak boleh muncul.',
            'level' => 'info',
            'audience' => 'users',
            'audience_value' => [$user->id],
            'recipients_count' => 1,
            'expires_at' => Carbon::now()->subMinute(),
        ]);

        DB::table('notifications')->insert([
            'id' => (string) \Illuminate\Support\Str::uuid(),
            'type' => 'App\\Notifications\\AdminAnnouncementNotification',
            'notifiable_type' => User::class,
            'notifiable_id' => $user->id,
            'announcement_id' => $expired->id,
            'data' => json_encode([
                'announcement_id' => $expired->id,
                'kind' => 'pengumuman',
                'level' => 'info',
                'title' => 'Sudah Kedaluwarsa',
                'body' => 'Tidak boleh muncul.',
            ]),
            'read_at' => null,
            'created_at' => Carbon::now()->subDay(),
            'updated_at' => Carbon::now()->subDay(),
        ]);

        // 3. Pesan masih aktif
        $this->postJson('/api/admin/announcements', [
            'type' => 'saran',
            'title' => 'Masih Aktif',
            'body' => 'Ini harus muncul.',
            'level' => 'info',
            'audience' => 'users',
            'audience_value' => [$user->id],
            'expires_at' => Carbon::now()->addDay()->toIso8601String(),
        ])->assertStatus(201);

        Sanctum::actingAs($user);
        $userNotifs = $this->getJson('/api/notifications')->assertOk();
        $userNotifs->assertJsonPath('data.unread_count', 1);
        $userNotifs->assertJsonPath('data.meta.total', 1);
        $userNotifs->assertJsonPath('data.items.0.title', 'Masih Aktif');

        // Activity log mencatat send + revoke
        $this->assertGreaterThanOrEqual(
            3,
            AdminActivityLog::whereIn('action', ['send_announcement', 'revoke_announcement'])->count()
        );
    }
}
