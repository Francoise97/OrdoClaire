<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMedicationRequest;
use App\Models\Medication;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MedicationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));

        $medications = Medication::query()
            ->withCount('prescriptionItems')
            ->when($search !== '', fn ($q) => $q->where('name', 'like', "%{$search}%"))
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $medications]);
    }

    public function store(StoreMedicationRequest $request): JsonResponse
    {
        $medication = Medication::create($request->validated());

        return response()->json([
            'message' => 'Médicament ajouté au catalogue.',
            'data' => $medication,
        ], 201);
    }

    public function update(StoreMedicationRequest $request, int $id): JsonResponse
    {
        $medication = Medication::findOrFail($id);
        $medication->update($request->validated());

        return response()->json([
            'message' => 'Médicament mis à jour.',
            'data' => $medication,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $medication = Medication::withCount('prescriptionItems')->findOrFail($id);

        if ($medication->prescription_items_count > 0) {
            $medication->update(['is_active' => false]);

            return response()->json([
                'message' => 'Ce médicament est utilisé dans des ordonnances existantes : il a été désactivé.',
                'data' => $medication,
            ]);
        }

        $medication->delete();

        return response()->json(['message' => 'Médicament supprimé du catalogue.']);
    }
}
