<?php
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes — The Receptionist / Switchboard
|--------------------------------------------------------------------------
| Every route in this file is automatically prefixed with `/api`.
| React (The Dining Room) sends HTTP requests here, and this file routes
| each order ticket to the right Head Chef (Controller method).
*/
Route::apiResource('suppliers', SupplierController::class);
Route::get('/categories', [CategoryController::class, 'index']);
Route::apiResource('products', ProductController::class);
