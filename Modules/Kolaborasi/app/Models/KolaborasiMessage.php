<?php

namespace Modules\Kolaborasi\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KolaborasiMessage extends Model
{
    use HasFactory;

    protected $table = 'kolaborasi_messages';

    protected $fillable = [
        'room_id',
        'user_id',
        'sender_name',
        'sender_initial',
        'avatar_color',
        'message',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function room(): BelongsTo
    {
        return $this->belongsTo(KolaborasiRoom::class, 'room_id');
    }
}
