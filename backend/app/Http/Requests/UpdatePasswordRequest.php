<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePasswordRequest extends FormRequest
{
    protected $stopOnFirstFailure = true; // the app shows only one error

    // nobody knows the password of a demo
    public function authorize(): bool
    {
        return ! $this->user()->isDemo();
    }

    public function rules(): array
    {
        return [
            'old_password' => ['required', 'string', 'current_password'],
            'password' => ['required', 'string', 'min:8', 'different:old_password'],
        ];
    }

    public function messages(): array
    {
        return [
            'old_password.current_password' => 'The old password is wrong.',
            'password.min' => 'The password needs at least 8 characters.',
            'password.different' => 'The new password is the same as the old one.',
        ];
    }
}
