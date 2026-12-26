<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IntakeLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'prescription_item_id',
        'scheduled_date',
        'time_slot',
        'taken_at',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_date' => 'date',
            'taken_at' => 'datetime',
        ];
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(PrescriptionItem::class, 'prescription_item_id');
    }
}
