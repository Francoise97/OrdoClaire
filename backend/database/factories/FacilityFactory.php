<?php

namespace Database\Factories;

use App\Models\Facility;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Facility>
 */
class FacilityFactory extends Factory
{
    protected $model = Facility::class;

    public function definition(): array
    {
        return [
            'name' => fake()->company().' Santé',
            'type' => fake()->randomElement(['hospital', 'clinic', 'cms', 'pharmacy']),
            'registration_number' => 'N° 2026-'.fake()->unique()->numerify('###'),
            'address' => fake()->address(),
            'is_verified' => true,
            'is_suspended' => false,
            'verified_at' => now(),
        ];
    }

    public function pending(): static
    {
        return $this->state(fn () => [
            'is_verified' => false,
            'is_suspended' => false,
            'verified_at' => null,
        ]);
    }
}
