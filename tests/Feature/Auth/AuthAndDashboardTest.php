<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Cloud\Models\CloudFile;
use Modules\Kalender\Models\KalenderTask;
use Modules\Kolaborasi\Models\KolaborasiRoom;
use Tests\TestCase;

class AuthAndDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_validates_required_fields_email_uniqueness_and_password_length(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);

        $this->postJson('/api/register', [
            'name' => '',
            'email' => 'taken@example.com',
            'password' => 'short',
            'password_confirmation' => 'short',
        ])
            ->assertStatus(422)
            ->assertJsonStructure([
                'message',
                'errors' => ['name', 'email', 'password'],
            ]);
    }

    public function test_register_returns_422_when_password_confirmation_does_not_match(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Budi Santoso',
            'email' => 'budi.mismatch@example.com',
            'password' => 'password123',
            'password_confirmation' => 'berbeda123',
        ])
            ->assertStatus(422)
            ->assertJsonPath('errors.password.0', 'Konfirmasi password tidak cocok.');
    }

    public function test_register_creates_user_without_issuing_token_and_returns_201(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Budi Santoso',
            'email' => 'budi@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertStatus(201)
            ->assertJson([
                'status' => 'success',
                'message' => 'Akun berhasil dibuat, silakan masuk.',
            ])
            ->assertJsonMissingPath('token');

        $this->assertDatabaseHas('users', [
            'name' => 'Budi Santoso',
            'email' => 'budi@example.com',
            'role' => 'user',
        ]);
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_registered_user_can_login_and_access_protected_dashboard_endpoints(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Siti Aminah',
            'email' => 'siti@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertStatus(201);

        // Unauthenticated requests must be rejected with 401
        $this->getJson('/api/user')->assertStatus(401);
        $this->getJson('/api/dashboard-summary')->assertStatus(401);
        $this->getJson('/api/kalender')->assertStatus(401);
        $this->getJson('/api/cloud')->assertStatus(401);
        $this->getJson('/api/kolaborasi')->assertStatus(401);

        // Login issues bearer token and returns user with role
        $loginRes = $this->postJson('/api/login', [
            'email' => 'siti@example.com',
            'password' => 'password123',
        ])
            ->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('user.role', 'user')
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'role']]);

        $token = $loginRes->json('token');
        $userId = $loginRes->json('user.id');

        KalenderTask::create([
            'user_id' => $userId,
            'title' => 'Tugas WebPro',
            'date' => '2026-12-20',
            'priority' => 'high',
        ]);

        CloudFile::create([
            'user_id' => $userId,
            'title' => 'Catatan.pdf',
            'type' => 'PDF',
            'size_label' => '1 MB',
            'size_bytes' => 1048576,
        ]);

        KolaborasiRoom::create([
            'user_id' => $userId,
            'title' => 'Diskusi API',
            'meeting_code' => 'abc-1234-xyz',
            'is_active' => true,
        ]);

        $headers = ['Authorization' => 'Bearer ' . $token];

        $this->withHeaders($headers)
            ->getJson('/api/user')
            ->assertStatus(200)
            ->assertJsonPath('user.email', 'siti@example.com')
            ->assertJsonPath('user.role', 'user');

        $this->withHeaders($headers)
            ->getJson('/api/dashboard-summary')
            ->assertStatus(200)
            ->assertJsonPath('stats.total_tasks', 1)
            ->assertJsonPath('stats.total_files', 1)
            ->assertJsonPath('stats.active_rooms', 1);

        $this->withHeaders($headers)->getJson('/api/kalender')->assertStatus(200)->assertJsonCount(1, 'data');
        $this->withHeaders($headers)->getJson('/api/cloud')->assertStatus(200)->assertJsonCount(1, 'data');
        $this->withHeaders($headers)->getJson('/api/kolaborasi')->assertStatus(200)->assertJsonCount(1, 'data.rooms');
    }
}
