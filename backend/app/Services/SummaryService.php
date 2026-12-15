<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Summary;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Orchestre la création d'un résumé : appel à l'IA puis persistance.
 */
class SummaryService
{
    public function __construct(private readonly AiService $ai) {}

    /**
     * Analyse un texte via l'IA et enregistre le résumé pour l'utilisateur.
     */
    public function createForUser(User $user, string $text): Summary
    {
        $result = $this->ai->summarize($text);

        return DB::transaction(function () use ($user, $text, $result): Summary {
            return $user->summaries()->create([
                'title' => $result['title'],
                'summary' => $result['summary'],
                'keywords' => $result['keywords'],
                'original_text' => $text,
            ]);
        });
    }
}
