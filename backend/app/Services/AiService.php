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

        if ($apiKey === '') {
            throw new AiServiceException("La clé du service d'intelligence artificielle n'est pas configurée.");
        }

        $prompt = $this->buildPrompt($text);

        try {
            $raw = match ($driver) {
                'groq' => $this->callGroq($prompt, $apiKey),
                default => $this->callGemini($prompt, $apiKey),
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
