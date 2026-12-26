<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Medication;
use Illuminate\Http\JsonResponse;

class MedicationController extends Controller
{
    public function index(): JsonResponse
    {
        $medications = Medication::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'form', 'color_hex', 'warnings']);

        $dosageOptions = collect(config('ordoclaire.dosage_options', []))
            ->map(fn (array $meta, string $key) => array_merge(['key' => $key], $meta))
            ->values();

        return response()->json([
            'medications' => $medications,
            'dosage_options' => $dosageOptions,
            'languages' => config('ordoclaire.languages'),
        ]);
    }
}
