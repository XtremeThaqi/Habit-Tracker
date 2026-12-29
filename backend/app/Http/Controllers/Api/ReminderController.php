<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PushSubscriptionRequest;
use App\Models\PushSubscription;
use App\Services\ReminderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

// the reminders of the website. The app on the phone plans its own
class ReminderController extends Controller
{
    private const MAX_BROWSERS = 10;

    // the browser sends this at every start, and when a reminder is turned on or off
    public function subscribe(PushSubscriptionRequest $request): Response
    {
        $user = $request->user();
        $tokenId = $user->currentAccessToken()->id;
        $hash = hash('sha256', $request->validated('endpoint'));

        // the browser can get a new address, then the old one of this login is over
        $others = PushSubscription::query()->where('endpoint_hash', '!=', $hash);
        (clone $others)->where('token_id', $tokenId)->delete();
        abort_if($others->where('user_id', $user->id)->count() >= self::MAX_BROWSERS, 422, 'You can have reminders in at most 10 browsers.');

        $values = [
            'user_id' => $user->id,
            'token_id' => $tokenId,
            'endpoint' => $request->validated('endpoint'),
            'public_key' => $request->validated('keys.p256dh'),
            'auth_token' => $request->validated('keys.auth'),
            'timezone' => $request->validated('timezone'),
            'daily_time' => $request->validated('daily_time'),
        ];
        PushSubscription::query()
            ->firstOrCreate(['endpoint_hash' => $hash], [...$values, 'checked_at' => now()])
            ->update($values);

        return response()->noContent();
    }

    // cron-job.org calls this every minute
    public function send(Request $request, ReminderService $reminderService): JsonResponse
    {
        $key = (string) config('services.cron.key');
        abort_unless($key !== '' && hash_equals($key, (string) $request->header('X-Cron-Key')), 403);

        return response()->json(['sent' => $reminderService->send()]);
    }
}
