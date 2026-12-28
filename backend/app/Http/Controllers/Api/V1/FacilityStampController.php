<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Facility;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FacilityStampController extends Controller
{
    public function uploadAdmin(Request $request, int $id): JsonResponse
    {
        $facility = Facility::findOrFail($id);
        return $this->store($request, $facility);
    }

    public function uploadSelf(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! $user->facility_id || ! $user->facility) {
            return response()->json(['message' => 'Aucun établissement rattaché à ce compte.'], 422);
        }
        return $this->store($request, $user->facility);
    }

    private function store(Request $request, Facility $facility): JsonResponse
    {
        $request->validate([
            'stamp' => ['required', 'file', 'mimes:png,jpg,jpeg,svg', 'max:4096'],
        ]);

        $dir = public_path('stamps');
        if (! is_dir($dir)) {
            mkdir($dir, 0775, true);
        }

        $file = $request->file('stamp');
        $ext = strtolower($file->getClientOriginalExtension() ?: 'png');
        $name = 'facility-' . $facility->id . '-' . time() . '.' . $ext;

        if ($facility->stamp_path && file_exists($dir . DIRECTORY_SEPARATOR . $facility->stamp_path)) {
            @unlink($dir . DIRECTORY_SEPARATOR . $facility->stamp_path);
        }

        $file->move($dir, $name);
        $facility->stamp_path = $name;
        $facility->save();
        $facility->refresh();

        return response()->json([
            'message' => 'Cachet enregistré.',
            'stamp_url' => $facility->stamp_url,
            'facility' => $facility,
        ]);
    }
}