<?php

namespace Modules\Kolaborasi\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KolaborasiRoom extends Model
{
    use HasFactory;

    protected $table = 'kolaborasi_rooms';

    protected $fillable = [
        'user_id',
        'title',
        'meeting_code',
        'is_active',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(KolaborasiMessage::class, 'room_id');
    }

    public function members(): HasMany
    {
        return $this->hasMany(KolaborasiRoomMember::class, 'room_id');
    }
}
