<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Remplit la base avec un compte de démonstration.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Compte démo',
            'email' => 'demo@example.com',
        ]);
    }
}
