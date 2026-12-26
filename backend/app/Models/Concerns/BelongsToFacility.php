<?php

namespace App\Models\Concerns;

use App\Models\Facility;
use App\Models\Scopes\FacilityScope;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Auth;

trait BelongsToFacility
{
    protected static function bootBelongsToFacility(): void
    {
        static::addGlobalScope(new FacilityScope());

        static::creating(function ($model) {
            if (empty($model->facility_id) && Auth::check() && Auth::user()->facility_id) {
                $model->facility_id = Auth::user()->facility_id;
            }
        });
    }

    public function facility(): BelongsTo
    {
        return $this->belongsTo(Facility::class);
    }
}
