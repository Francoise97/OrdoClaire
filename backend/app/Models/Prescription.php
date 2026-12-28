<?php

namespace App\Models;

use App\Models\Concerns\BelongsToFacility;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Prescription extends Model
{
    use BelongsToFacility, HasFactory;

    protected $fillable = [
        'facility_id',
        'user_id',
        'patient_id',
        'access_token',
        'patient_alias',
        'preferred_language',
        'status',
        'start_date',
        'expires_at',
        'cancelled_at',
        'dispensed_at',
        'dispensed_by',
        'dispensed_facility_id',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'expires_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'dispensed_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Prescription $prescription) {
            // RG4 — Chaque ordonnance est identifiée par un UUID v4
            if (empty($prescription->access_token)) {
                $prescription->access_token = (string) Str::uuid();
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(User::class, 'patient_id');
    }

    public function dispensedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dispensed_by');
    }

    public function dispensedFacility(): BelongsTo
    {
        return $this->belongsTo(Facility::class, 'dispensed_facility_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(PrescriptionItem::class);
    }

    public function isCancelled(): bool
    {
        return $this->status === 'cancelled';
    }

    public function isExpired(): bool
    {
        return now()->greaterThan($this->expires_at);
    }

    public function getTreatmentEndDateAttribute()
    {
        $maxDays = (int) ($this->items->max('duration_days') ?? 1);

        return $this->start_date->copy()->addDays(max(0, $maxDays - 1));
    }

    public function getDisplayStatusAttribute(): string
    {
        if ($this->isCancelled()) {
            return 'cancelled';
        }

        if ($this->isExpired()) {
            return 'expired';
        }

        if (now()->startOfDay()->greaterThan($this->treatment_end_date)) {
            return 'completed';
        }

        return 'active';
    }

    public function getReferenceCodeAttribute(): string
    {
        return sprintf('ORD-%s-%03d', $this->start_date->format('Y'), $this->id);
    }

    public function getPatientUrlAttribute(): string
    {
        return rtrim((string) config('ordoclaire.frontend_url'), '/').'/o/'.$this->access_token;
    }
}
