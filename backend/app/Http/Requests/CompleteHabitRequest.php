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
                "after:-1 year",
                "before_or_equal:tomorrow", // it can be tomorrow already where the phone is
            ],

            // a check: done or not. Without it a check changes to the opposite
            "completed" => [
                "nullable",
                "boolean",
            ],

            // the new number of a count
            "progress" => [
                "nullable",
                "integer",
                "between:0,99999",
            ],

            // how long a timer was running
            "elapsed_seconds" => [
                "nullable",
                "integer",
                "between:0,59940",
            ],

            // when a timer was over, it can be saved later
            "done_at" => [
                "nullable",
                "date",
                "after:-1 year",
            ],
        ];
    }
}
