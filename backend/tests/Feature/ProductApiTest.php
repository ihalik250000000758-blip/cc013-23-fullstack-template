<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_populates_categories_and_products(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('categories', 3);
        $this->assertDatabaseCount('products', 25);
    }

    public function test_get_categories_and_products_return_json_with_cors_headers(): void
    {
        $this->seed(DatabaseSeeder::class);

        $catResponse = $this->withHeaders(['Origin' => 'http://127.0.0.1:5173'])
            ->getJson('/api/categories');

        $catResponse->assertStatus(200)
            ->assertHeader('Access-Control-Allow-Origin', 'http://127.0.0.1:5173')
            ->assertJsonCount(3);

        $prodResponse = $this->withHeaders(['Origin' => 'http://localhost:5173'])
            ->getJson('/api/products');

        $prodResponse->assertStatus(200)
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173')
            ->assertJsonCount(25)
            ->assertJsonStructure([
                '*' => ['id', 'category_id', 'name', 'price', 'stock', 'category' => ['id', 'name']],
            ]);
    }

    public function test_post_product_rejects_invalid_input_with_422(): void
    {
        $this->seed(DatabaseSeeder::class);
        $category = Category::first();

        $response = $this->postJson('/api/products', [
            'category_id' => $category->id,
            'name' => '',
            'price' => -50,
            'stock' => -1,
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'price', 'stock']);

        $this->assertDatabaseCount('products', 25);
    }

    public function test_post_product_creates_and_persists_valid_row_with_201(): void
    {
        $this->seed(DatabaseSeeder::class);
        $category = Category::where('name', 'Peripherals')->first();

        $response = $this->postJson('/api/products', [
            'category_id' => $category->id,
            'name' => 'UIC Mechanical Keyboard',
            'price' => 2499,
            'stock' => 10,
        ]);

        $response->assertStatus(201)
            ->assertJsonFragment([
                'name' => 'UIC Mechanical Keyboard',
                'stock' => 10,
            ]);

        $this->assertDatabaseHas('products', [
            'name' => 'UIC Mechanical Keyboard',
            'category_id' => $category->id,
            'stock' => 10,
        ]);
    }

    public function test_delete_product_removes_row(): void
    {
        $this->seed(DatabaseSeeder::class);
        $product = Product::first();

        $response = $this->deleteJson("/api/products/{$product->id}");

        $response->assertStatus(200);
        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }
}
