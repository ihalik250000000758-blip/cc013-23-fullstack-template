<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Category Model — The Pantry Manager (Eloquent ORM)
 *
 * Safely translates PHP calls into parameterized SQL queries for the
 * `categories` parent table inside MySQL (`webdev2_app`).
 */
class Category extends Model
{
    protected $fillable = ['name'];

    /**
     * One Category has many Products (1:N Parent -> Child relationship).
     */
    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }
}
