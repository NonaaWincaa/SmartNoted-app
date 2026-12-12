<?php

namespace Modules\Kolaborasi\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Modules\Kolaborasi\Models\KolaborasiMessage;
use Modules\Kolaborasi\Models\KolaborasiRoom;
use Modules\Kolaborasi\Models\KolaborasiRoomMember;

class KolaborasiController extends Controller
{
    public function index(): JsonResponse
    {
        $rooms = KolaborasiRoom::with(['user:id,name,email', 'members.user:id,name,email'])
            ->where('is_active', true)
            ->latest()
            ->get();

        $messages = KolaborasiMessage::latest()->take(50)->get()->reverse()->values();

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

        KolaborasiRoomMember::create([
            'room_id' => $room->id,
            'user_id' => $request->user()->id,
            'role' => 'admin',
        ]);

        $room->load(['user:id,name,email', 'members.user:id,name,email']);

        return response()->json([
            'status' => 'success',
            'message' => 'Grup diskusi berhasil dibuat.',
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
                'message' => 'Kode rapat/grup tidak ditemukan atau sudah berakhir.',
            ], 404);
        }

        KolaborasiRoomMember::firstOrCreate(
            ['room_id' => $room->id, 'user_id' => $request->user()->id],
            ['role' => 'member']
        );

        $room->load(['user:id,name,email', 'members.user:id,name,email']);

        return response()->json([
            'status' => 'success',
            'data' => $room,
        ]);
    }

    public function addMember(Request $request, int $id): JsonResponse
    {
        $room = KolaborasiRoom::findOrFail($id);

        if ($room->user_id !== $request->user()->id && $request->user()->role !== 'admin') {
            return response()->json([
                'status' => 'error',
                'message' => 'Hanya pengelola grup yang dapat menambahkan member.',
            ], 403);
        }

        $validated = $request->validate([
            'email' => 'required|email|exists:users,email',
        ]);

        $targetUser = User::where('email', $validated['email'])->first();

        $member = KolaborasiRoomMember::firstOrCreate(
            ['room_id' => $room->id, 'user_id' => $targetUser->id],
            ['role' => 'member']
        );

        $member->load('user:id,name,email');

        return response()->json([
            'status' => 'success',
            'message' => 'Member berhasil ditambahkan ke grup.',
            'data' => $member,
        ], 201);
    }

    public function removeMember(Request $request, int $id, int $userId): JsonResponse
    {
        $room = KolaborasiRoom::findOrFail($id);

        if ($room->user_id !== $request->user()->id && $request->user()->role !== 'admin') {
            return response()->json([
                'status' => 'error',
                'message' => 'Hanya pengelola grup yang dapat menghapus member.',
            ], 403);
        }

        if ($room->user_id === $userId) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pengelola utama grup tidak dapat dihapus.',
            ], 400);
        }

        KolaborasiRoomMember::where('room_id', $room->id)
            ->where('user_id', $userId)
            ->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Member berhasil dihapus dari grup.',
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
