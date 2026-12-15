<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

/**
 * DatabaseSeeder — Populates MySQL (`webdev2_app`) with Move-In Essentials + Staging Furniture
 *
 * Run via: php artisan migrate:fresh --seed
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Fixed Move-In Essentials (Parent rows FIRST!)
        Category::insert([
            ['name' => 'Peripherals', 'created_at' => now(), 'updated_at' => now()],
            ['name' => 'Audio',       'created_at' => now(), 'updated_at' => now()],
            ['name' => 'Monitors',    'created_at' => now(), 'updated_at' => now()],
        ]);

        // 2. Bulk Staging Furniture (25 realistic fake products)
        Product::factory()->count(25)->create();

        // 3. TLA 3 Staging Furniture (10 realistic fake suppliers)
        \App\Models\Supplier::factory()->count(10)->create();
    }
}
