<?php

namespace App\Http\Requests;

trait GoalRules
{
    // a count has a number and a unit, a timer has minutes. $first is "required" or "sometimes"
    private function goalRules(mixed $type, string $first): array
    {
        return match ($type) {
            'metric' => [
                'target' => [$first, 'integer', 'between:1,99999'],
                'unit' => [$first, 'string', 'max:12'],
            ],
            'timer' => [
                'target' => [$first, 'integer', 'between:1,999'],
                'unit' => ['exclude'],
            ],
            default => [
                'target' => ['exclude'],
                'unit' => ['exclude'],
            ],
        };
    }

    // 1 = Monday, 7 = Sunday
    private function dayRules(): array
    {
        return [
            'days' => ['sometimes', 'array', 'min:1', 'max:7'],
            'days.*' => ['integer', 'between:1,7', 'distinct'],
        ];
    }
}
