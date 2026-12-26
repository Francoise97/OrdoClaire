<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMedicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'form' => ['required', Rule::in(['tablet', 'syrup', 'drops', 'capsule'])],
            'color_hex' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'warnings' => ['nullable', 'string', 'max:500'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
