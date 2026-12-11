<?php

namespace Modules\Cloud\Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Modules\Cloud\Models\CloudFile;

class CloudDatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::where('email', 'wincarlin@example.com')->first() ?? User::first();
        if (! $user) {
            return;
        }

        $files = [
            [
                'user_id' => $user->id,
                'title' => 'Catatan Matematika',
                'type' => 'PDF',
                'size_label' => '2.3 MB',
                'size_bytes' => 2411724,
                'icon' => 'ri-file-pdf-2-line',
                'icon_class' => 'icon-pdf',
            ],
            [
                'user_id' => $user->id,
                'title' => 'Diagram Sistem',
                'type' => 'PNG',
                'size_label' => '1.1 MB',
                'size_bytes' => 1153433,
                'icon' => 'ri-image-2-line',
                'icon_class' => 'icon-img',
            ],
            [
                'user_id' => $user->id,
                'title' => 'Folder Tugas Akhir',
                'type' => 'Files',
                'size_label' => '45 MB',
                'size_bytes' => 47185920,
                'icon' => 'ri-folder-3-line',
                'icon_class' => 'icon-fold',
            ],
        ];

        foreach ($files as $file) {
            CloudFile::create($file);
        }
    }
}
