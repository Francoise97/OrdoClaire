<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * RG2 — Un établissement en attente ou suspendu ne peut effectuer aucune opération métier.
 */
class EnsureFacilityIsVerified
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['message' => 'Authentification requise.'], 401);
        }

        if ($user->hasRole('admin')) {
            return $next($request);
        }

        $facility = $user->facility;

        if (! $facility) {
            return response()->json([
                'message' => 'Aucun établissement n’est rattaché à votre compte.',
            ], 403);
        }

        if ($facility->is_suspended) {
            return response()->json([
                'message' => 'Votre établissement a été suspendu par l’administrateur.',
                'code' => 'FACILITY_SUSPENDED',
            ], 403);
        }

        if (! $facility->is_verified) {
            return response()->json([
                'message' => 'Votre établissement est en attente de validation par l’administrateur.',
                'code' => 'FACILITY_PENDING',
            ], 403);
        }

        if (! $user->is_active) {
            return response()->json([
                'message' => 'Votre compte praticien est désactivé.',
                'code' => 'USER_INACTIVE',
            ], 403);
        }

        return $next($request);
    }
}
