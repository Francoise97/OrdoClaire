<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RegisterFacilityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'facility_name' => ['required', 'string', 'max:150'],
            'facility_type' => ['required', Rule::in(['hospital', 'clinic', 'cms', 'pharmacy'])],
            'registration_number' => ['required', 'string', 'max:80', 'unique:facilities,registration_number'],
            'address' => ['required', 'string', 'max:255'],
            'name' => ['required', 'string', 'max:150'],
            'specialty' => ['nullable', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:180', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ];
    }
}
