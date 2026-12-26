<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StorePrescriptionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $allowedQtyKeys = array_keys(config('ordoclaire.dosage_options', []));

        return [
            'patient_alias' => ['required', 'string', 'max:80'],
            'preferred_language' => ['required', Rule::in(['fr', 'ee', 'kbp'])],
            'start_date' => ['required', 'date'],
            'items' => ['required', 'array', 'min:1', 'max:15'],
            'items.*.medication_id' => ['required', 'integer', Rule::exists('medications', 'id')->where('is_active', true)],
            // RG7 — Seules les doses couvertes par un segment audio sont acceptées
            'items.*.audio_qty_key' => ['required', Rule::in($allowedQtyKeys)],
            'items.*.morning' => ['required', 'boolean'],
            'items.*.noon' => ['required', 'boolean'],
            'items.*.evening' => ['required', 'boolean'],
            'items.*.meal_condition' => ['required', Rule::in(['before', 'with_after', 'any'])],
            'items.*.duration_days' => ['required', 'integer', 'min:1', 'max:365'],
        ];
    }

    /**
     * RG6 — Chaque ligne doit comporter au moins un moment de prise (matin, midi ou soir).
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            foreach ((array) $this->input('items', []) as $index => $item) {
                $hasSlot = ! empty($item['morning']) || ! empty($item['noon']) || ! empty($item['evening']);
                if (! $hasSlot) {
                    $validator->errors()->add(
                        "items.{$index}.morning",
                        'Veuillez sélectionner au moins un moment de prise (matin, midi ou soir).'
                    );
                }
            }
        });
    }
}
