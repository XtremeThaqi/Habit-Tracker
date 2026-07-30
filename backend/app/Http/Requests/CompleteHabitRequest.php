<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CompleteHabitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }


    public function rules(): array
    {
        $habit = $this->route('habit');

        $rules = [
            "date" => [
                "nullable",
                "date_format:Y-m-d",
            ],
        ];

        // Accept progress and elapsed_seconds as optional for backward compatibility.
        // The controller will treat completions as simple check toggles regardless of stored habit type.
        $rules['progress'] = ['nullable','integer','min:0'];
        $rules['elapsed_seconds'] = ['nullable','integer','min:0'];

        return $rules;
    }
}
