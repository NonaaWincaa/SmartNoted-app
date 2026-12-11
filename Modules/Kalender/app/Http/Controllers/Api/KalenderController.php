<?php

namespace Modules\Kalender\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Kalender\Models\KalenderTask;

class KalenderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $tasks = KalenderTask::where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $tasks,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'date' => 'required|string|max:100',
            'time' => 'nullable|string|max:20',
            'priority' => 'in:low,medium,high',
            'note' => 'nullable|string',
        ]);

        $task = KalenderTask::create([
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'date' => $validated['date'],
            'time' => $validated['time'] ?? null,
            'priority' => $validated['priority'] ?? 'medium',
            'note' => $validated['note'] ?? null,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Tugas berhasil ditambahkan.',
            'data' => $task,
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $task = KalenderTask::where('user_id', $request->user()->id)->findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'date' => 'sometimes|required|string|max:100',
            'time' => 'nullable|string|max:20',
            'priority' => 'in:low,medium,high',
            'note' => 'nullable|string',
        ]);

        $task->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Tugas berhasil diperbarui.',
            'data' => $task,
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $task = KalenderTask::where('user_id', $request->user()->id)->findOrFail($id);
        $task->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Tugas berhasil dihapus.',
        ]);
    }
}
