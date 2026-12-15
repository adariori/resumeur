<?php

declare(strict_types=1);

use App\Models\User;
use Laravel\Sanctum\Sanctum;

it('inscrit un utilisateur et renvoie un token', function (): void {
    $response = $this->postJson('/api/auth/register', [
        'name' => 'Alice',
        'email' => 'alice@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ]);

    $response
        ->assertCreated()
        ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email']]);

    expect($response->json('user.email'))->toBe('alice@example.com');
    expect($response->json('token'))->toBeString()->not->toBeEmpty();

    $this->assertDatabaseHas('users', ['email' => 'alice@example.com']);
});

it('refuse une inscription avec un e-mail déjà utilisé', function (): void {
    User::factory()->create(['email' => 'alice@example.com']);

    $this->postJson('/api/auth/register', [
        'name' => 'Alice',
        'email' => 'alice@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('email');
});

it('connecte un utilisateur avec des identifiants valides', function (): void {
    $user = User::factory()->create([
        'email' => 'bob@example.com',
        'password' => 'password123',
    ]);

    $response = $this->postJson('/api/auth/login', [
        'email' => 'bob@example.com',
        'password' => 'password123',
    ]);

    $response
        ->assertOk()
        ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email']]);

    expect($response->json('user.id'))->toBe($user->id);
});

it('refuse la connexion avec un mot de passe incorrect', function (): void {
    User::factory()->create([
        'email' => 'bob@example.com',
        'password' => 'password123',
    ]);

    $this->postJson('/api/auth/login', [
        'email' => 'bob@example.com',
        'password' => 'mauvais-mot-de-passe',
    ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('email');
});

it("renvoie le profil de l'utilisateur connecté", function (): void {
    $user = User::factory()->create();

    Sanctum::actingAs($user);

    $this->getJson('/api/user')
        ->assertOk()
        ->assertJsonPath('data.email', $user->email);
});

it("protège l'accès au profil pour les visiteurs", function (): void {
    $this->getJson('/api/user')->assertStatus(401);
});

it('révoque le token à la déconnexion', function (): void {
    $user = User::factory()->create();
    $token = $user->createToken('auth')->plainTextToken;

    $this->withToken($token)
        ->postJson('/api/auth/logout')
        ->assertNoContent();

    $this->assertDatabaseCount('personal_access_tokens', 0);

    // Le guard Sanctum met l'utilisateur en cache : on le réinitialise pour
    // vérifier que le token révoqué n'est plus accepté.
    $this->app['auth']->forgetGuards();

    $this->withToken($token)
        ->getJson('/api/user')
        ->assertStatus(401);
});
