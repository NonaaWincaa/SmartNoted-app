<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Pesan siaran / pengumuman yang dikirim Admin ke pengguna.
 */
class Announcement extends Model
{
    protected $table = 'announcements';

    protected $fillable = [
        'admin_id',
        'type',
        'title',
        'body',
        'level',
        'audience',
        'audience_value',
        'recipients_count',
        'expires_at',
        'revoked_at',
    ];

    protected function casts(): array
    {
        return [
            'audience_value' => 'array',
            'recipients_count' => 'integer',
            'expires_at' => 'datetime',
            'revoked_at' => 'datetime',
        ];
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'admin_id');
    }
}
