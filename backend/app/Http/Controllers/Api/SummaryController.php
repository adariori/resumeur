<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSummaryRequest;
use App\Http\Resources\SummaryResource;
use App\Models\Summary;
use App\Services\SummaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class SummaryController extends Controller
{
    public function __construct(private readonly SummaryService $summaries) {}

    /**
     * Liste paginée des résumés de l'utilisateur connecté.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = max(1, min($request->integer('per_page', 6), 50));

        $summaries = $request->user()
            ->summaries()
            ->latest()
            ->paginate($perPage);

        return SummaryResource::collection($summaries);
    }

    /**
     * Analyse un texte via l'IA et enregistre le résumé.
     */
    public function store(StoreSummaryRequest $request): JsonResponse
    {
        $summary = $this->summaries->createForUser(
            $request->user(),
            $request->validated('text'),
        );

        return (new SummaryResource($summary))->response()->setStatusCode(201);
    }

    /**
     * Détail d'un résumé (propriétaire uniquement).
     */
    public function show(Summary $summary): SummaryResource
    {
        Gate::authorize('view', $summary);

        return new SummaryResource($summary);
    }

    /**
     * Suppression d'un résumé (propriétaire uniquement).
     */
    public function destroy(Summary $summary): Response
    {
        Gate::authorize('delete', $summary);

        $summary->delete();

        return response()->noContent();
    }
}
