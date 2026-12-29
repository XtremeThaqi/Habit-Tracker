<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rules\Password;

// for a new password. Log in doesn't use it, so old passwords still work
trait PasswordRules
{
    // put it last and after "bail", so the leak service is asked only when everything else is right
    private function newPassword(): Password
    {
        return Password::min(8)->letters()->numbers()->uncompromised();
    }

    private function passwordMessages(): array
    {
        $weak = 'Use at least 8 characters, with a letter and a number.';

        return [
            'password.min' => $weak,
            'password.letters' => $weak,
            'password.numbers' => $weak,
            'password.uncompromised' => 'This password is in a list of leaked passwords. Choose another one.',
        ];
    }
}
