<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PrescriptionItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'prescription_id',
        'medication_id',
        'dosage_quantity',
        'dosage_unit',
        'audio_qty_key',
        'morning',
        'noon',
        'evening',
        'meal_condition',
        'duration_days',
    ];

    protected function casts(): array
    {
        return [
            'dosage_quantity' => 'float',
            'morning' => 'boolean',
            'noon' => 'boolean',
            'evening' => 'boolean',
            'duration_days' => 'integer',
        ];
    }

    public function prescription(): BelongsTo
    {
        return $this->belongsTo(Prescription::class);
    }

    public function medication(): BelongsTo
    {
        return $this->belongsTo(Medication::class);
    }

    public function intakeLogs(): HasMany
    {
        return $this->hasMany(IntakeLog::class);
    }

    /**
     * @return array<int, string>
     */
    public function activeSlots(): array
    {
        $slots = [];
        if ($this->morning) {
            $slots[] = 'morning';
        }
        if ($this->noon) {
            $slots[] = 'noon';
        }
        if ($this->evening) {
            $slots[] = 'evening';
        }

        return $slots;
    }
}
