<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\Summary;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Summary
 */
class SummaryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'summary' => $this->summary,
            'keywords' => $this->keywords ?? [],
            'original_text' => $this->original_text,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
