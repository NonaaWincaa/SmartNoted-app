<?php

namespace Modules\Kalender\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KalenderTask extends Model
{
    use HasFactory;

    protected $table = 'kalender_tasks';

    protected $fillable = [
        'user_id',
        'title',
        'date',
        'time',
        'priority',
        'note',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
