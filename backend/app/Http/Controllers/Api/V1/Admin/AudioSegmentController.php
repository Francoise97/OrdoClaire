<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AudioSegment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AudioSegmentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $language = (string) $request->query('language', '');

        $all = AudioSegment::query()
            ->orderBy('language')
            ->orderBy('id')
            ->get();

        $counts = [];
        foreach (['fr', 'ee', 'kbp'] as $lang) {
            $subset = $all->where('language', $lang);
            $counts[$lang] = [
                'total' => $subset->count(),
                'uploaded' => $subset->filter(fn (AudioSegment $s) => $s->fileExists())->count(),
            ];
        }

        $filtered = $all
            ->when(in_array($language, ['fr', 'ee', 'kbp'], true), fn ($c) => $c->where('language', $language))
            ->values()
            ->map(fn (AudioSegment $segment) => [
                'id' => $segment->id,
                'segment_key' => $segment->segment_key,
                'language' => $segment->language,
                'label_fr' => $segment->label_fr,
                'file_path' => $segment->file_path,
                'url' => $segment->url,
                'available' => $segment->fileExists(),
                'duration_ms' => $segment->duration_ms,
                'updated_at' => $segment->updated_at?->toISOString(),
            ]);

        return response()->json([
            'counts' => $counts,
            'total_segments' => $all->count(),
            'data' => $filtered,
        ]);
    }

    public function upload(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:mp3,mpeg,wav,m4a,ogg', 'max:2048'],
            'duration_ms' => ['nullable', 'integer', 'min:100', 'max:60000'],
        ]);

        $segment = AudioSegment::findOrFail($id);
        $file = $request->file('file');
        $extension = $file->getClientOriginalExtension() ?: 'mp3';
        $path = "audio/{$segment->language}/{$segment->segment_key}.{$extension}";

        $file->storeAs("audio/{$segment->language}", "{$segment->segment_key}.{$extension}", 'public');

        $segment->update([
            'file_path' => $path,
            'duration_ms' => $request->input('duration_ms', $segment->duration_ms),
        ]);

        return response()->json([
            'message' => 'Segment audio enregistré avec succès.',
            'data' => [
                'id' => $segment->id,
                'segment_key' => $segment->segment_key,
                'language' => $segment->language,
                'url' => $segment->url,
                'available' => $segment->fileExists(),
                'duration_ms' => $segment->duration_ms,
            ],
        ]);
    }
}
