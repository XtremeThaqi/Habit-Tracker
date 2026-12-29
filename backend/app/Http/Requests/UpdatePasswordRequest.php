<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePasswordRequest extends FormRequest
{
    use PasswordRules;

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
            'password' => ['bail', 'required', 'string', 'different:old_password', $this->newPassword()],
        ];
    }

    public function messages(): array
    {
        return [
            ...$this->passwordMessages(),
            'old_password.current_password' => 'The old password is wrong.',
            'password.different' => 'The new password is the same as the old one.',
        ];
    }
}
