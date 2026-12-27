<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreHabitRequest extends FormRequest
{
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
        $type = $this->input('type');

        $rules = [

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
        ];

        // conditional rules based on type
        if ($type === 'metric') {
            $rules['target'] = ['required','integer','min:1'];
            $rules['unit'] = ['required','string','max:64'];
        } elseif ($type === 'timer') {
            // target is minutes for timer
            $rules['target'] = ['required','integer','min:1'];
            $rules['unit'] = ['nullable'];
        } else {
            // check
            $rules['target'] = ['nullable'];
            $rules['unit'] = ['nullable'];
        }

        return $rules;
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
