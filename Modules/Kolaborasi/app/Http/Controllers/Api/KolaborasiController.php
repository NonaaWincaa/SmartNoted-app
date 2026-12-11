<?php

namespace Modules\Kolaborasi\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Modules\Kolaborasi\Models\KolaborasiMessage;
use Modules\Kolaborasi\Models\KolaborasiRoom;

class KolaborasiController extends Controller
{
    public function index(): JsonResponse
    {
        $rooms = KolaborasiRoom::where('is_active', true)->latest()->get();
        $messages = KolaborasiMessage::latest()->take(20)->get()->reverse()->values();

        return response()->json([
            'status' => 'success',
            'data' => [
                'rooms' => $rooms,
                'messages' => $messages,
            ],
        ]);
    }

    public function createRoom(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
        ]);

        $code = strtolower(Str::random(3) . '-' . Str::random(4) . '-' . Str::random(3));

        $room = KolaborasiRoom::create([
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'meeting_code' => $code,
            'is_active' => true,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Ruang rapat berhasil dibuat.',
            'data' => $room,
        ], 201);
    }

    public function joinRoom(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'meeting_code' => 'required|string|max:32',
        ]);

        $room = KolaborasiRoom::where('meeting_code', $validated['meeting_code'])
            ->where('is_active', true)
            ->first();

        if (! $room) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kode rapat tidak ditemukan atau sudah berakhir.',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => $room,
        ]);
    }

    public function sendMessage(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'room_id' => 'nullable|exists:kolaborasi_rooms,id',
            'message' => 'required|string|max:1000',
        ]);

        $user = $request->user();
        $words = explode(' ', trim($user->name));
        $initial = strtoupper(substr($words[0], 0, 1) . (isset($words[1]) ? substr($words[1], 0, 1) : ''));

        $msg = KolaborasiMessage::create([
            'room_id' => $validated['room_id'] ?? null,
            'user_id' => $user->id,
            'sender_name' => $user->name,
            'sender_initial' => $initial,
            'avatar_color' => '#6366f1',
            'message' => $validated['message'],
        ]);

        return response()->json([
            'status' => 'success',
            'data' => $msg,
        ], 201);
    }
}
