<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateHabitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            "name" => [
                "sometimes",
                "required",
                "string",
                "max:255",
            ],

            "emoji" => [
                "sometimes",
                "nullable",
                "string",
                "max:32",
            ],

            "start_time" => [
                "sometimes",
                "nullable",
                "date_format:H:i",
            ],

            "end_time" => [
                "sometimes",
                "nullable",
                "date_format:H:i",
            ],
        ];
    }
}
