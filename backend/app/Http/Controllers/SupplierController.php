<?php

namespace App\Http\Controllers;

use App\Models\Supplier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SupplierController extends Controller
{
    /**
     * Display a listing of all suppliers (newest first).
     */
    public function index(): JsonResponse
    {
        return response()->json(Supplier::latest()->get(), 200);
    }

    /**
     * Validate and store a newly created supplier in MySQL.
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'company_name'  => 'required|string|max:120',
            'contact_email' => 'required|email|unique:suppliers,contact_email',
            'city'          => 'required|string|max:80',
        ]);

        return response()->json(Supplier::create($data), 201);
    }

    /**
     * Display the specified supplier.
     */
    public function show(Supplier $supplier): JsonResponse
    {
        return response()->json($supplier, 200);
    }

    /**
     * Update the specified supplier.
     */
    public function update(Request $request, Supplier $supplier): JsonResponse
    {
        $data = $request->validate([
            'company_name'  => 'required|string|max:120',
            'contact_email' => 'required|email|unique:suppliers,contact_email,' . $supplier->id,
            'city'          => 'required|string|max:80',
        ]);

        $supplier->update($data);

        return response()->json($supplier, 200);
    }

    /**
     * Remove the specified supplier.
     */
    public function destroy(Supplier $supplier): JsonResponse
    {
        $supplier->delete();

        return response()->json(['message' => 'Supplier deleted.'], 200);
    }
}