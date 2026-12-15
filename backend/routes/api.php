<?php

declare(strict_types=1);

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\SummaryController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes — Résumeur de texte
|--------------------------------------------------------------------------
| Préfixe global « /api » appliqué automatiquement (bootstrap/app.php).
| Authentification par token Bearer (Laravel Sanctum).
*/

Route::prefix('auth')->group(function (): void {
    Route::post('register', [AuthController::class, 'register'])->middleware('throttle:6,1');
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:6,1');
    Route::post('logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
});

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('user', [AuthController::class, 'me']);

    Route::get('summaries', [SummaryController::class, 'index']);
    Route::post('summaries', [SummaryController::class, 'store'])->middleware('throttle:10,1');
    Route::get('summaries/{summary}', [SummaryController::class, 'show']);
    Route::delete('summaries/{summary}', [SummaryController::class, 'destroy']);
});
