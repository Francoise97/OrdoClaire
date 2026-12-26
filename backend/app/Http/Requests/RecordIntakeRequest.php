<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RecordIntakeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'prescription_item_id' => ['required', 'integer'],
            'time_slot' => ['required', Rule::in(['morning', 'noon', 'evening'])],
            'scheduled_date' => ['nullable', 'date'],
            'taken' => ['nullable', 'boolean'],
        ];
    }
}
