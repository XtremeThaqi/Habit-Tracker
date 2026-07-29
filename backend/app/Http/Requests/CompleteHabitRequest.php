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

        // If habit is available, add conditional validation
        if ($habit) {
            if ($habit->type === 'metric') {
                $rules['progress'] = ['required','integer','min:0'];
            } elseif ($habit->type === 'timer') {
                // elapsed seconds provided from client
                $rules['elapsed_seconds'] = ['required','integer','min:0'];
            } else {
                // check: nothing extra required (toggle behavior)
            }
        } else {
            // if no habit in route, accept both optional
            $rules['progress'] = ['nullable','integer','min:0'];
            $rules['elapsed_seconds'] = ['nullable','integer','min:0'];
        }

        return $rules;
    }
}
