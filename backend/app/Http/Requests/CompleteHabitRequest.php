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
        return [
            "date" => [
                "nullable",
                "date_format:Y-m-d",
            ],

            // the new number of a count
            "progress" => [
                "nullable",
                "integer",
                "between:0,999",
            ],

            // how long a timer was running
            "elapsed_seconds" => [
                "nullable",
                "integer",
                "between:0,10800",
            ],

            // when a timer was over, it can be saved later
            "done_at" => [
                "nullable",
                "date",
            ],
        ];
    }
}
