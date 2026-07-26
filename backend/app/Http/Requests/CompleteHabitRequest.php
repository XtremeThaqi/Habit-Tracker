<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CompleteHabitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            "date" => [
                "nullable",
                "date_format:Y-m-d",
            ],

            "completed" => [
                "nullable",
                "boolean",
            ],
        ];
    }
}
