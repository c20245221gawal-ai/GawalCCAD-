
<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DisposalFacilityController;
use App\Http\Controllers\DisposalManifestController;
use App\Http\Controllers\GeneratorController;
use App\Http\Controllers\TransporterController;
use App\Http\Controllers\WasteCategoryController;

// Home
Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

// Authenticated Routes
Route::middleware(['auth'])->group(function () {

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])
        ->name('dashboard');

    // Disposal Manifests CRUD
    Route::resource('disposal-manifests', DisposalManifestController::class)
        ->except(['show']);

    // Waste Categories CRUD
    Route::resource('waste-categories', WasteCategoryController::class)
        ->except(['show']);

    // Generators CRUD
    Route::resource('generators', GeneratorController::class);

    // Transporters CRUD
    Route::resource('transporters', TransporterController::class);

    // Disposal Facilities CRUD
    Route::resource('disposal-facilities', DisposalFacilityController::class);
});

// Settings Routes
require __DIR__.'/settings.php';

// Authentication Routes
require __DIR__.'/auth.php';
