<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes — Résumeur de texte
|--------------------------------------------------------------------------
| Auth Sanctum commune :
|   POST /api/register, POST /api/login, POST /api/logout, GET /api/me
| Routes protégées (à implémenter, précédées de auth:sanctum) :
|   POST   /api/summaries        Envoie le texte, appelle l'IA, enregistre et renvoie le résultat
|   GET    /api/summaries        Liste paginée de l'historique
|   GET    /api/summaries/{id}   Détail
|   DELETE /api/summaries/{id}   Suppression
| Rate limiting IA : throttle:10,1
*/
