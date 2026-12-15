<?php

declare(strict_types=1);

use App\Models\Summary;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;

/**
 * Texte valide respectant les bornes de configuration (>= 100 caractères).
 */
function validText(): string
{
    return str_repeat('Ceci est un texte suffisamment long pour être résumé par le service. ', 5);
}

/**
 * Simule une réponse réussie du fournisseur d'IA (Gemini).
 */
function fakeAiSuccess(): void
{
    Http::fake([
        'generativelanguage.googleapis.com/*' => Http::response([
            'candidates' => [[
                'content' => ['parts' => [[
                    'text' => json_encode([
                        'title' => 'Titre généré',
                        'summary' => 'Ceci est un résumé généré par le service.',
                        'keywords' => ['test', 'résumé', 'intelligence'],
                    ]),
                ]]],
            ]],
        ], 200),
    ]);
}

beforeEach(function (): void {
    config(['ai.driver' => 'gemini', 'ai.api_key' => 'test-key']);
});

it('refuse la liste des résumés aux visiteurs', function (): void {
    $this->getJson('/api/summaries')->assertStatus(401);
});

it('crée un résumé analysé par l’IA pour l’utilisateur connecté', function (): void {
    fakeAiSuccess();

    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $response = $this->postJson('/api/summaries', ['text' => validText()]);

    $response
        ->assertCreated()
        ->assertJsonStructure(['data' => ['id', 'title', 'summary', 'keywords', 'original_text', 'created_at']])
        ->assertJsonPath('data.title', 'Titre généré');

    $this->assertDatabaseHas('summaries', [
        'user_id' => $user->id,
        'title' => 'Titre généré',
    ]);
});

it('génère un résumé hors-ligne sans clé API (driver local)', function (): void {
    config(['ai.driver' => 'local', 'ai.api_key' => '']);
    Http::fake();

    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $response = $this->postJson('/api/summaries', ['text' => validText()]);

    $response
        ->assertCreated()
        ->assertJsonStructure(['data' => ['id', 'title', 'summary', 'keywords', 'original_text', 'created_at']]);

    Http::assertNothingSent();

    expect($response->json('data.title'))->not->toBeEmpty();
    expect($response->json('data.summary'))->not->toBeEmpty();
    expect($response->json('data.keywords'))->not->toBeEmpty();
});

it('valide le texte envoyé', function (): void {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $this->postJson('/api/summaries', ['text' => 'trop court'])
        ->assertStatus(422)
        ->assertJsonValidationErrors('text');

    $this->postJson('/api/summaries', [])
        ->assertStatus(422)
        ->assertJsonValidationErrors('text');
});

it("renvoie 503 lorsque le service d'IA est indisponible", function (): void {
    Http::fake([
        'generativelanguage.googleapis.com/*' => Http::response(['error' => 'boom'], 500),
    ]);

    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $this->postJson('/api/summaries', ['text' => validText()])
        ->assertStatus(503)
        ->assertJsonStructure(['message']);
});

it("ne liste que les résumés de l'utilisateur connecté", function (): void {
    $user = User::factory()->create();
    $other = User::factory()->create();

    Summary::factory()->count(2)->create(['user_id' => $user->id]);
    Summary::factory()->create(['user_id' => $other->id]);

    Sanctum::actingAs($user);

    $response = $this->getJson('/api/summaries');

    $response
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonStructure(['data', 'meta' => ['current_page', 'last_page', 'total']]);

    expect($response->json('meta.total'))->toBe(2);
});

it("renvoie le détail d'un résumé au propriétaire", function (): void {
    $user = User::factory()->create();
    $summary = Summary::factory()->create(['user_id' => $user->id]);

    Sanctum::actingAs($user);

    $this->getJson("/api/summaries/{$summary->id}")
        ->assertOk()
        ->assertJsonPath('data.id', $summary->id);
});

it("interdit l'accès au résumé d'un autre utilisateur", function (): void {
    $user = User::factory()->create();
    $other = User::factory()->create();
    $summary = Summary::factory()->create(['user_id' => $other->id]);

    Sanctum::actingAs($user);

    $this->getJson("/api/summaries/{$summary->id}")->assertStatus(403);
    $this->deleteJson("/api/summaries/{$summary->id}")->assertStatus(403);
});

it('supprime un résumé appartenant à l’utilisateur connecté', function (): void {
    $user = User::factory()->create();
    $summary = Summary::factory()->create(['user_id' => $user->id]);

    Sanctum::actingAs($user);

    $this->deleteJson("/api/summaries/{$summary->id}")->assertNoContent();

    $this->assertDatabaseMissing('summaries', ['id' => $summary->id]);
});
