<?php

namespace App\Models\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;
use Illuminate\Support\Facades\Auth;

/**
 * RG3 — Cloisonnement strict entre établissements.
 * Un praticien / responsable ne voit jamais les données d'un autre établissement.
 */
class FacilityScope implements Scope
{
    public function apply(Builder $builder, Model $model): void
    {
        $user = Auth::user();

        if (! $user) {
            return;
        }

        if ($user->hasRole('admin')) {
            return;
        }

        $builder->where($model->qualifyColumn('facility_id'), $user->facility_id);
    }
}
