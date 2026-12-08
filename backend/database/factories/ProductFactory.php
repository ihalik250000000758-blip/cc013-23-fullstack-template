<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * ProductFactory — Staging Furniture Generator
 *
 * Generates realistic fake product records in bulk for testing & demos.
 * Requires parent `categories` rows to exist first.
 *
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Product>
 */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        return [
            'category_id' => Category::inRandomOrder()->first()->id,
            'name' => fake()->words(3, true),
            'price' => fake()->randomFloat(2, 50, 5000),
            'stock' => fake()->numberBetween(1, 100),
        ];
    }
}
