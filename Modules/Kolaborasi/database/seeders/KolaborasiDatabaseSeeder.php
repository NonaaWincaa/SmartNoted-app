<?php

namespace Modules\Kolaborasi\Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Modules\Kolaborasi\Models\KolaborasiMessage;
use Modules\Kolaborasi\Models\KolaborasiRoom;

class KolaborasiDatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::where('email', 'wincarlin@example.com')->first() ?? User::first();
        if (! $user) {
            return;
        }

        $room = KolaborasiRoom::create([
            'user_id' => $user->id,
            'title' => 'Room Matematika',
            'meeting_code' => 'mat-2026-sn',
            'is_active' => true,
        ]);

        $messages = [
            [
                'room_id' => $room->id,
                'user_id' => $user->id,
                'sender_name' => 'Arief Rahmadan',
                'sender_initial' => 'AR',
                'avatar_color' => '#6366f1',
                'message' => 'Sudah saya upload materi integral di folder bersama ya!',
            ],
            [
                'room_id' => $room->id,
                'user_id' => $user->id,
                'sender_name' => 'Rara Azizah',
                'sender_initial' => 'RA',
                'avatar_color' => '#10b981',
                'message' => 'Oke siap, nanti jam 7 kita bahas via video call.',
            ],
        ];

        foreach ($messages as $msg) {
            KolaborasiMessage::create($msg);
        }
    }
}
