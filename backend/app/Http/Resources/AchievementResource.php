<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AchievementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [

            "id" =>
            data_get(
                $this->resource,
                "id"
            ),


            "emoji" =>
            data_get(
                $this->resource,
                "emoji"
            ),


            "title" =>
            data_get(
                $this->resource,
                "title"
            ),


            "subtitle" =>
            data_get(
                $this->resource,
                "subtitle"
            ),


            "type" =>
            data_get(
                $this->resource,
                "type"
            ),


            "goal" =>
            (int)
            data_get(
                $this->resource,
                "goal",
                0
            ),


            "unlocked_at" =>
            data_get(
                $this->resource,
                "unlocked_at"
            )
                ?
                data_get(
                    $this->resource,
                    "unlocked_at"
                )
                :
                null,

        ];
    }
}
