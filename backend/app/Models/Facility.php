<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Facility extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'type',
        'registration_number',
        'address',
        'stamp_path',
        'is_verified',
        'is_suspended',
        'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'is_verified' => 'boolean',
            'is_suspended' => 'boolean',
            'verified_at' => 'datetime',
        ];
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function prescriptions(): HasMany
    {
        return $this->hasMany(Prescription::class);
    }

    public function getValidationStatusAttribute(): string
    {
        if ($this->is_suspended) {
            return 'suspended';
        }

        return $this->is_verified ? 'verified' : 'pending';
    }

    protected $appends = ['stamp_url'];

    public function getStampUrlAttribute(): ?string
    {
        if (! $this->stamp_path) {
            return null;
        }
        return rtrim((string) config('app.url'), '/') . '/stamps/' . rawurlencode($this->stamp_path);
    }
}