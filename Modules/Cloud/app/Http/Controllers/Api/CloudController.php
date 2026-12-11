<?php

namespace Modules\Cloud\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Modules\Cloud\Models\CloudFile;

class CloudController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $files = CloudFile::where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        $totalBytes = $files->sum('size_bytes');
        $quotaBytes = 20 * 1024 * 1024 * 1024; // 20 GB

        return response()->json([
            'status' => 'success',
            'data' => $files,
            'storage' => [
                'used_bytes' => $totalBytes,
                'quota_bytes' => $quotaBytes,
                'used_percent' => $quotaBytes > 0 ? round(($totalBytes / $quotaBytes) * 100, 2) : 0,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'file' => 'nullable|file|max:20480',
            'type' => 'nullable|string|max:50',
        ]);

        $filePath = null;
        $sizeBytes = 0;
        $sizeLabel = '0 MB';
        $type = $request->input('type', 'Files');
        $icon = 'ri-file-3-line';
        $iconClass = 'icon-fold';

        if ($request->hasFile('file')) {
            $uploaded = $request->file('file');
            $filePath = $uploaded->store('cloud_files/' . $request->user()->id, 'public');
            $sizeBytes = $uploaded->getSize();
            $sizeLabel = round($sizeBytes / 1048576, 2) . ' MB';
            $ext = strtoupper($uploaded->getClientOriginalExtension());
            $type = $ext ?: 'Files';

            if ($ext === 'PDF') {
                $icon = 'ri-file-pdf-2-line';
                $iconClass = 'icon-pdf';
            } elseif (in_array($ext, ['PNG', 'JPG', 'JPEG', 'WEBP'])) {
                $icon = 'ri-image-2-line';
                $iconClass = 'icon-img';
            }
        }

        $cloudFile = CloudFile::create([
            'user_id' => $request->user()->id,
            'title' => $request->input('title'),
            'type' => $type,
            'size_label' => $sizeLabel,
            'size_bytes' => $sizeBytes,
            'icon' => $icon,
            'icon_class' => $iconClass,
            'file_path' => $filePath,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'File berhasil diunggah.',
            'data' => $cloudFile,
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $cloudFile = CloudFile::where('user_id', $request->user()->id)->findOrFail($id);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
        ]);

        $cloudFile->update([
            'title' => $validated['title'],
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Nama file berhasil diperbarui.',
            'data' => $cloudFile,
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $cloudFile = CloudFile::where('user_id', $request->user()->id)->findOrFail($id);

        if ($cloudFile->file_path && Storage::disk('public')->exists($cloudFile->file_path)) {
            Storage::disk('public')->delete($cloudFile->file_path);
        }

        $cloudFile->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'File berhasil dihapus.',
        ]);
    }

    public function resetAll(Request $request): JsonResponse
    {
        $files = CloudFile::where('user_id', $request->user()->id)->get();

        foreach ($files as $cloudFile) {
            if ($cloudFile->file_path && Storage::disk('public')->exists($cloudFile->file_path)) {
                Storage::disk('public')->delete($cloudFile->file_path);
            }
            $cloudFile->delete();
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Seluruh ruang penyimpanan berhasil dikosongkan ke 0.',
        ]);
    }
}
