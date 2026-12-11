<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Modules\Cloud\Database\Seeders\CloudDatabaseSeeder;
use Modules\Kalender\Database\Seeders\KalenderDatabaseSeeder;
use Modules\Kolaborasi\Database\Seeders\KolaborasiDatabaseSeeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Akun Admin Demo
        User::updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Administrator',
                'role' => 'admin',
                'password' => Hash::make('password123'),
            ]
        );

        // Akun User Biasa Demo
        User::updateOrCreate(
            ['email' => 'wincarlin@example.com'],
            [
                'name' => 'Wincarlin',
                'role' => 'user',
                'password' => Hash::make('password123'),
            ]
        );

        $this->call([
            KalenderDatabaseSeeder::class,
            CloudDatabaseSeeder::class,
            KolaborasiDatabaseSeeder::class,
        ]);
    }
}
