<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class AudioSegment extends Model
{
    use HasFactory;

    protected $fillable = [
        'segment_key',
        'language',
        'label_fr',
        'file_path',
        'duration_ms',
    ];

    protected function casts(): array
    {
        return [
            'duration_ms' => 'integer',
        ];
    }

    public function fileExists(): bool
    {
        return ! empty($this->file_path) && Storage::disk('public')->exists($this->file_path);
    }

    public function getUrlAttribute(): ?string
    {
        if (! $this->fileExists()) {
            return null;
        }

        return Storage::disk('public')->url($this->file_path);
    }
}
