<?php

namespace Modules\Cloud\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CloudFile extends Model
{
    use HasFactory;

    protected $table = 'cloud_files';

    protected $fillable = [
        'user_id',
        'title',
        'type',
        'size_label',
        'size_bytes',
        'icon',
        'icon_class',
        'file_path',
    ];

    protected $appends = ['file_url'];

    public function getFileUrlAttribute(): ?string
    {
        return $this->file_path ? asset('storage/' . $this->file_path) : null;
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
