<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\JsonResponse;

/**
 * CategoryController — The Head Chef for Categories
 *
 * Receives requests from routes/api.php (Receptionist), asks the Category Model
 * (Pantry Manager) for rows from MySQL, and serves a JSON "Plated Dish".
 */
class CategoryController extends Controller
{
    /**
     * GET /api/categories
     * Returns all parent categories as JSON (200 OK).
     */
    public function index(): JsonResponse
    {
        return response()->json(Category::all(), 200);
    }
}
