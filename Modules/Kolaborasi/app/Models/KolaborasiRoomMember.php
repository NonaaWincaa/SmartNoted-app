<?php

namespace Modules\Kolaborasi\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KolaborasiRoomMember extends Model
{
    use HasFactory;

    protected $table = 'kolaborasi_room_members';

    protected $fillable = [
        'room_id',
        'user_id',
        'role',
    ];

    public function room(): BelongsTo
    {
        return $this->belongsTo(KolaborasiRoom::class, 'room_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
