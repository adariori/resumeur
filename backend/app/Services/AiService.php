<?php

declare(strict_types=1);

namespace App\Services;

use App\Exceptions\AiServiceException;
use Illuminate\Support\Facades\Http;
use Throwable;

/**
 * Encapsule l'appel au fournisseur d'IA et la validation de sa réponse.
 */
class AiService
{
    /**
     * Résume un texte et renvoie un tableau structuré et validé.
     *
     * @return array{title: string, summary: string, keywords: list<string>}
     */
    public function summarize(string $text): array
    {
        $driver = (string) config('ai.driver');
        $apiKey = (string) config('ai.api_key');

        try {
            $raw = match ($driver) {
                'local' => $this->summarizeLocally($text),
                'groq' => $this->callGroq($this->buildPrompt($text), $this->requireApiKey($apiKey)),
                default => $this->callGemini($this->buildPrompt($text), $this->requireApiKey($apiKey)),
            };
        } catch (AiServiceException $exception) {
            throw $exception;
        } catch (Throwable $exception) {
            throw new AiServiceException(
                "Le service d'intelligence artificielle est temporairement indisponible.",
                0,
                $exception,
            );
        }

        return $this->parse($raw);
    }

    /**
     * Construit l'instruction envoyée au modèle.
     */
    private function buildPrompt(string $text): string
    {
        return <<<PROMPT
        Tu es un assistant francophone qui résume des textes.
        Réponds UNIQUEMENT avec un objet JSON valide, sans texte ni balise autour.
        Format attendu : {"title": string, "summary": string, "keywords": string[]}
        - "title" : un titre court (moins de 80 caractères).
        - "summary" : un résumé clair de 3 à 5 phrases.
        - "keywords" : entre 3 et 6 mots-clés pertinents.

        Texte à résumer :
        """
        {$text}
        """
        PROMPT;
    }

    /**
     * Vérifie qu'une clé API est disponible pour un fournisseur distant.
     */
    private function requireApiKey(string $apiKey): string
    {
        if ($apiKey === '') {
            throw new AiServiceException("La clé du service d'intelligence artificielle n'est pas configurée.");
        }

        return $apiKey;
    }

    /**
     * Génère un résumé localement, sans appel réseau (mode hors-ligne).
     *
     * Approche extractive : les premières phrases forment le résumé, les mots
     * les plus fréquents forment les mots-clés. Aucune clé API n'est requise.
     */
    private function summarizeLocally(string $text): string
    {
        $clean = trim((string) preg_replace('/\s+/u', ' ', $text));
        $sentences = $this->splitSentences($clean);

        return (string) json_encode([
            'title' => $this->buildLocalTitle($clean, $sentences),
            'summary' => $this->buildLocalSummary($clean, $sentences),
            'keywords' => $this->extractKeywords($clean),
        ], JSON_UNESCAPED_UNICODE);
    }

    /**
     * @return list<string>
     */
    private function splitSentences(string $text): array
    {
        $parts = preg_split('/(?<=[.!?…])\s+/u', $text, -1, PREG_SPLIT_NO_EMPTY) ?: [];

        return array_values(array_filter(
            array_map('trim', $parts),
            static fn (string $sentence): bool => $sentence !== '',
        ));
    }

    /**
     * @param  list<string>  $sentences
     */
    private function buildLocalTitle(string $text, array $sentences): string
    {
        $base = $sentences[0] ?? $text;

        return mb_strlen($base) > 75 ? mb_substr($base, 0, 75).'…' : $base;
    }

    /**
     * @param  list<string>  $sentences
     */
    private function buildLocalSummary(string $text, array $sentences): string
    {
        if ($sentences === []) {
            return mb_substr($text, 0, 300);
        }

        $summary = '';
        foreach (array_slice($sentences, 0, 3) as $sentence) {
            if ($summary !== '' && mb_strlen($summary.' '.$sentence) > 400) {
                break;
            }
            $summary = $summary === '' ? $sentence : $summary.' '.$sentence;
        }

        return trim($summary);
    }

    /**
     * @return list<string>
     */
    private function extractKeywords(string $text): array
    {
        $stopwords = [
            'les', 'des', 'une', 'aux', 'avec', 'pour', 'dans', 'sont', 'plus', 'mais',
            'est', 'pas', 'que', 'qui', 'sur', 'par', 'tout', 'leur', 'vous', 'nous',
            'elle', 'ils', 'elles', 'être', 'avoir', 'fait', 'aussi', 'cette', 'comme',
            'entre', 'vers', 'sans', 'afin', 'donc', 'alors', 'ainsi', 'peut', 'sous',
        ];

        preg_match_all('/[\p{L}\p{N}]+/u', mb_strtolower($text), $matches);

        $counts = [];
        foreach ($matches[0] as $word) {
            if (mb_strlen($word) < 4 || in_array($word, $stopwords, true)) {
                continue;
            }
            $counts[$word] = ($counts[$word] ?? 0) + 1;
        }

        arsort($counts);

        return array_values(array_slice(array_keys($counts), 0, 5));
    }

    /**
     * Appel à l'API Google Gemini.
     */
    private function callGemini(string $prompt, string $apiKey): string
    {
        $model = (string) config('ai.models.gemini');
        $url = (string) (config('ai.api_url') ?: "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent");

        $response = Http::timeout((int) config('ai.timeout'))
            ->withQueryParameters(['key' => $apiKey])
            ->acceptJson()
            ->post($url, [
                'contents' => [
                    ['parts' => [['text' => $prompt]]],
                ],
            ]);

        if (! $response->successful()) {
            throw new AiServiceException("Le service d'intelligence artificielle est temporairement indisponible.");
        }

        $content = $response->json('candidates.0.content.parts.0.text');

        if (! is_string($content) || $content === '') {
            throw new AiServiceException("La réponse du service d'intelligence artificielle est inexploitable.");
        }

        return $content;
    }

    /**
     * Appel à l'API Groq (compatible OpenAI).
     */
    private function callGroq(string $prompt, string $apiKey): string
    {
        $url = (string) (config('ai.api_url') ?: 'https://api.groq.com/openai/v1/chat/completions');

        $response = Http::timeout((int) config('ai.timeout'))
            ->withToken($apiKey)
            ->acceptJson()
            ->post($url, [
                'model' => (string) config('ai.models.groq'),
                'response_format' => ['type' => 'json_object'],
                'messages' => [
                    ['role' => 'system', 'content' => 'Tu résumes des textes en français et réponds uniquement en JSON.'],
                    ['role' => 'user', 'content' => $prompt],
                ],
            ]);

        if (! $response->successful()) {
            throw new AiServiceException("Le service d'intelligence artificielle est temporairement indisponible.");
        }

        $content = $response->json('choices.0.message.content');

        if (! is_string($content) || $content === '') {
            throw new AiServiceException("La réponse du service d'intelligence artificielle est inexploitable.");
        }

        return $content;
    }

    /**
     * Extrait et valide le JSON renvoyé par le fournisseur.
     *
     * @return array{title: string, summary: string, keywords: list<string>}
     */
    private function parse(string $raw): array
    {
        $decoded = json_decode($this->extractJson($raw), true);

        if (! is_array($decoded) || ! isset($decoded['summary']) || ! is_string($decoded['summary']) || trim($decoded['summary']) === '') {
            throw new AiServiceException("La réponse du service d'intelligence artificielle est inexploitable.");
        }

        return [
            'title' => $this->normalizeTitle($decoded['title'] ?? null),
            'summary' => trim($decoded['summary']),
            'keywords' => $this->normalizeKeywords($decoded['keywords'] ?? []),
        ];
    }

    private function normalizeTitle(mixed $title): string
    {
        $title = is_string($title) ? trim($title) : '';

        return $title !== '' ? $title : 'Résumé sans titre';
    }

    /**
     * @return list<string>
     */
    private function normalizeKeywords(mixed $keywords): array
    {
        if (is_string($keywords)) {
            $keywords = explode(',', $keywords);
        }

        if (! is_array($keywords)) {
            return [];
        }

        $normalized = array_map(
            static fn (mixed $keyword): string => trim((string) $keyword),
            $keywords,
        );

        return array_values(array_filter($normalized, static fn (string $keyword): bool => $keyword !== ''));
    }

    /**
     * Récupère le premier objet JSON présent dans la chaîne (tolère les ```).
     */
    private function extractJson(string $raw): string
    {
        $raw = trim($raw);

        if (str_starts_with($raw, '```')) {
            $raw = (string) preg_replace('/^```[a-zA-Z]*\s*/', '', $raw);
            $raw = (string) preg_replace('/\s*```$/', '', $raw);
        }

        $start = strpos($raw, '{');
        $end = strrpos($raw, '}');

        if ($start === false || $end === false || $end < $start) {
            return $raw;
        }

        return substr($raw, $start, $end - $start + 1);
    }
}
