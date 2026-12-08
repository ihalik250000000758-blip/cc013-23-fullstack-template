<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Blueprint 2 (CHILD TABLE) — Must run AFTER `categories`
 *
 * Links every product to a valid parent category via `category_id`.
 * If a category is deleted, `cascadeOnDelete()` automatically cleans up its products.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id(); // BIGINT UNSIGNED PRIMARY KEY

            // Foreign Key linking to Parent table 'categories'
            $table->foreignId('category_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->string('name', 120);
            $table->decimal('price', 10, 2);
            $table->unsignedInteger('stock')->default(0);
            $table->timestamps(); // created_at & updated_at
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
