<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * ProductController — The Head Chef for Products
 *
 * Validates incoming ingredients (request data), asks the Product Model
 * (Pantry Manager) to read/write MySQL, and returns a clean JSON "Plated Dish":
 *   - 200 OK                   (Read / Update / Delete succeeded)
 *   - 201 Created              (New row saved to MySQL)
 *   - 422 Unprocessable Entity (Automatic validation guard rejected bad input)
 */
class ProductController extends Controller
{
    /**
     * GET /api/products
     * Fetch all products (with their parent category) newest-first.
     */
    public function index(): JsonResponse
    {
        return response()->json(
            Product::with('category')->latest()->get(),
            200
        );
    }

    /**
     * POST /api/products
     * Validate input first (422 if invalid), then save to MySQL and return 201 Created.
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name'        => 'required|string|max:120',
            'price'       => 'required|numeric|min:0',
            'stock'       => 'required|integer|min:0',
        ]);

        $item = Product::create($data);

        return response()->json($item->load('category'), 201);
    }

    /**
     * GET /api/products/{product}
     * Fetch a single product by ID.
     */
    public function show(Product $product): JsonResponse
    {
        return response()->json($product->load('category'), 200);
    }

    /**
     * PUT/PATCH /api/products/{product}
     * TODO (Student Challenge): Wire up an Edit form in React to call this endpoint.
     */
    public function update(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate([
            'category_id' => 'sometimes|exists:categories,id',
            'name'        => 'sometimes|string|max:120',
            'price'       => 'sometimes|numeric|min:0',
            'stock'       => 'sometimes|integer|min:0',
        ]);

        $product->update($data);

        return response()->json($product->load('category'), 200);
    }

    /**
     * DELETE /api/products/{product}
     * TODO (Student Challenge #4): Wire up a Delete button in ProductTable.jsx to call this endpoint.
     */
    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return response()->json([
            'message' => 'Product deleted successfully.',
            'deleted_id' => $product->id,
        ], 200);
    }
}
