<?php

declare(strict_types=1);

return [
    /*
    |--------------------------------------------------------------------------
    | Fournisseur d'intelligence artificielle
    |--------------------------------------------------------------------------
    | driver : "local" (hors-ligne, sans clé), "gemini" (Google) ou "groq".
    | La clé API et l'URL ne doivent JAMAIS être commitées (voir .env).
    */
    'driver' => env('AI_DRIVER', 'local'),
    'api_key' => env('AI_API_KEY'),
    'api_url' => env('AI_API_URL'),
    'timeout' => (int) env('AI_TIMEOUT', 45),

    'models' => [
        'gemini' => env('AI_MODEL', 'gemini-1.5-flash'),
        'groq' => env('AI_MODEL', 'llama-3.3-70b-versatile'),
    ],

    'limits' => [
        'min_chars' => 100,
        'max_chars' => 10000,
    ],
];
