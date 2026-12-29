<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PushSubscriptionRequest extends FormRequest
{
    // Google, Mozilla, Microsoft and Apple. The server sends requests to this address, so no other one is allowed
    private const ENDPOINT = '#^https://(fcm\.googleapis\.com|jmt17\.google\.com|updates\.push\.services\.mozilla\.com'
        .'|([a-z0-9-]+\.)+(notify\.windows\.com|push\.apple\.com))/[!-~]+$#D';

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'endpoint' => ['required', 'string', 'max:2000', 'regex:'.self::ENDPOINT],
            'keys.p256dh' => ['required', 'string', 'regex:/^B[\w-]{86}$/D'],
            'keys.auth' => ['required', 'string', 'regex:/^[\w-]{22}$/D'],
            'timezone' => ['required', 'string', 'max:64', 'timezone:all_with_bc'],
            'daily_time' => ['nullable', 'date_format:H:i'],
        ];
    }
}
