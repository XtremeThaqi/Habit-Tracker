<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAvatarRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            "avatar" => [
                "required",
                "mimes:jpg,png,webp",
                "max:500",
                "dimensions:max_width=2000,max_height=2000",
            ],
        ];
    }
}
