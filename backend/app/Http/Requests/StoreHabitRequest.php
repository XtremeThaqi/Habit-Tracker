<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreHabitRequest extends FormRequest
{
    use GoalRules;

    public function authorize(): bool
    {
        return $this->user() !== null;
    }


    protected function prepareForValidation(): void
    {
        $this->merge([

            "name" =>
            trim(
                $this->name
            ),


            "emoji" =>
            $this->emoji ?: null,

            // default type to check for backwards compatibility
            "type" => $this->type ?: 'check',

        ]);
    }



    public function rules(): array
    {
        return [

            "name" => [
                "required",
                "string",
                "max:255",
            ],


            "emoji" => [
                "nullable",
                "string",
                "max:32",
            ],


            "start_time" => [
                "nullable",
                "date_format:H:i",
            ],


            "end_time" => [
                "nullable",
                "date_format:H:i",
                "after_or_equal:start_time",
            ],

            "reminder_time" => [
                "nullable",
                "date_format:H:i",
            ],

            // habit type
            'type' => ['required','in:check,metric,timer'],

            ...$this->goalRules($this->input('type'), 'required'),
            ...$this->dayRules(),
        ];
    }



    public function messages(): array
    {
        return [

            "name.required" =>
            "Habit name is required.",


            "name.max" =>
            "Habit name cannot exceed 255 characters.",


            "start_time.date_format" =>
            "Start time must use HH:MM format.",


            "end_time.after_or_equal" =>
            "End time must be after the start time.",

        ];
    }
}
