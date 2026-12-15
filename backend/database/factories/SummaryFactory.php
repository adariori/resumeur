<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Summary;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Summary>
 */
class SummaryFactory extends Factory
{
    protected $model = Summary::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'title' => $this->faker->sentence(4),
            'summary' => $this->faker->paragraph(),
            'keywords' => $this->faker->words(4),
            'original_text' => $this->faker->paragraphs(3, true),
        ];
    }
}
