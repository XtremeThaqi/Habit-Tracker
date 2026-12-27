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
        $type = $this->input('type') ?? $this->route('habit')?->type;

        $rules = [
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

            "reminder_time" => [
                "sometimes",
                "nullable",
                "date_format:H:i",
            ],

            'type' => ['sometimes','in:check,metric,timer'],
        ];

        if ($type === 'metric') {
            $rules['target'] = ['sometimes','required','integer','min:1'];
            $rules['unit'] = ['sometimes','required','string','max:64'];
        } elseif ($type === 'timer') {
            $rules['target'] = ['sometimes','required','integer','min:1'];
            $rules['unit'] = ['sometimes','nullable'];
        } else {
            $rules['target'] = ['sometimes','nullable'];
            $rules['unit'] = ['sometimes','nullable'];
        }

        return $rules;
    }
}
