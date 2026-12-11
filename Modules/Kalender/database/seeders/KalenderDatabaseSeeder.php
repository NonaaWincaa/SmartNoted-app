<?php

namespace Modules\Kalender\Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Modules\Kalender\Models\KalenderTask;

class KalenderDatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::where('email', 'wincarlin@example.com')->first() ?? User::first();
        if (! $user) {
            return;
        }

        $tasks = [
            [
                'user_id' => $user->id,
                'date' => '11 Desember 2026',
                'title' => 'Tugas Fisika',
                'time' => '23:59',
                'priority' => 'high',
                'note' => 'Kumpulkan laporan praktikum gelombang.',
            ],
            [
                'user_id' => $user->id,
                'date' => '12 Desember 2026',
                'title' => 'Diskusi Integral',
                'time' => '19:00',
                'priority' => 'medium',
                'note' => 'Bahas materi integral bersama Arief & Rara.',
            ],
        ];

        foreach ($tasks as $task) {
            KalenderTask::create($task);
        }
    }
}
