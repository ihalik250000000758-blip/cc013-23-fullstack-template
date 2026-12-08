<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Product Model — The Pantry Manager (Eloquent ORM)
 *
 * Safely translates PHP calls into parameterized SQL queries for the
 * `products` child table inside MySQL (`webdev2_app`).
 */
class Product extends Model
{
    use HasFactory;

    // Whitelist of columns allowed for mass assignment (Product::create($data))
    protected $fillable = ['category_id', 'name', 'price', 'stock'];

    /**
     * Each Product belongs to one Parent Category.
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}
