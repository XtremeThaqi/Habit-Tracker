<?php

namespace App\Services;

use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Minishlink\WebPush\ContentEncoding;
use Minishlink\WebPush\Encryption;
use Minishlink\WebPush\Notification;
use Minishlink\WebPush\Subscription;
use Minishlink\WebPush\WebPush;
use Psr\Http\Message\RequestInterface;
use Throwable;

// sends notifications to browsers. The package encrypts them, and Laravel sends many at the same time
class PushSender extends WebPush
{
    private const TIMEOUT = 5; // seconds

    private const AT_ONCE = 50;

    public function __construct()
    {
        parent::__construct(
            ['VAPID' => config('services.vapid')],
            ['TTL' => 15 * 60, 'urgency' => 'high'] // when the phone is off for longer, it doesn't come anymore
        );
        $this->setReuseVAPIDHeaders(true);
    }

    // each message has a subscription, a title and a body. Returns the status of each one, null when it failed
    public function send(array $messages): array
    {
        $requests = array_filter(array_map($this->encrypt(...), $messages));
        $results = Http::pool(function (Pool $pool) use ($requests) {
            foreach ($requests as $key => $request) {
                $pool->as($key)
                    ->timeout(self::TIMEOUT)
                    ->withoutRedirecting()
                    ->withHeaders($request->getHeaders())
                    ->withBody((string) $request->getBody(), $request->getHeaderLine('Content-Type'))
                    ->post((string) $request->getUri());
            }
        }, self::AT_ONCE);

        return array_map(function (mixed $result) {
            $status = $result instanceof Response ? $result->status() : null;
            if (! $status || $status >= 400) {
                Log::warning('A reminder was not sent. Status: '.($status ?? 'no answer'));
            }

            return $status;
        }, $results);
    }

    // null when the keys of the browser are wrong, so the others are still sent
    private function encrypt(array $message): ?RequestInterface
    {
        try {
            $browser = $message['subscription'];
            $payload = Encryption::padPayload(
                json_encode(['title' => $message['title'], 'body' => $message['body']]),
                Encryption::MAX_COMPATIBILITY_PAYLOAD_LENGTH,
                ContentEncoding::aes128gcm
            );
            $to = new Subscription($browser->endpoint, $browser->public_key, $browser->auth_token, ContentEncoding::aes128gcm);

            return $this->prepare([new Notification($to, $payload, [], [])])[0];
        } catch (Throwable $error) {
            Log::warning('A reminder was not encrypted. '.$error->getMessage());

            return null;
        }
    }
}
