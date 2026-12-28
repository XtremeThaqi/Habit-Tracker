<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateHabitRequest extends FormRequest
{
    use GoalRules;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $type = $this->input('type') ?? $this->route('habit')?->type;

        return [
            "name" => [
                "sometimes",
                "required",
                "string",
                "max:255",
            ],

            "emoji" => [
                "sometimes",
                "required",
                "string",
                "max:32",
            ],

            "reminder_time" => [
                "sometimes",
                "nullable",
                "date_format:H:i",
            ],

            'type' => ['sometimes','in:check,metric,timer'],

            // a new type needs a new goal
            ...$this->goalRules($type, $this->has('type') ? 'required' : 'sometimes'),
            ...$this->dayRules(),
        ];
    }
}
