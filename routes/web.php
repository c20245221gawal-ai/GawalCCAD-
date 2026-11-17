
<?php

use Illuminate\Support\Facades\Route;
<<<<<<< HEAD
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
=======
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DisposalManifestController;
use App\Http\Controllers\DisposalFacilityController;
use App\Http\Controllers\WasteCategoryController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\ConfirmablePasswordController;
use App\Http\Controllers\Auth\EmailVerificationNotificationController;
use App\Http\Controllers\Auth\EmailVerificationPromptController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\Auth\VerifyEmailController;

Route::get('/login', [AuthenticatedSessionController::class, 'create'])
    ->middleware('guest')
    ->name('login');
Route::post('/login', [AuthenticatedSessionController::class, 'store'])
    ->middleware('guest');

Route::get('/register', [RegisteredUserController::class, 'create'])
    ->middleware('guest')
    ->name('register');
Route::post('/register', [RegisteredUserController::class, 'store'])
    ->middleware('guest');

Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

Route::get('/forgot-password', [PasswordResetLinkController::class, 'create'])
    ->middleware('guest')
    ->name('password.request');
Route::post('/forgot-password', [PasswordResetLinkController::class, 'store'])
    ->middleware('guest')
    ->name('password.email');
Route::get('/reset-password/{token}', [NewPasswordController::class, 'create'])
    ->middleware('guest')
    ->name('password.reset');
Route::post('/reset-password', [NewPasswordController::class, 'store'])
    ->middleware('guest')
    ->name('password.store');

Route::get('/verify-email', EmailVerificationPromptController::class)
    ->middleware(['auth', 'throttle:6,1'])
    ->name('verification.notice');
Route::get('/verify-email/{id}/{hash}', VerifyEmailController::class)
    ->middleware(['auth', 'signed', 'throttle:6,1'])
    ->name('verification.verify');
Route::post('/email/verification-notification', [EmailVerificationNotificationController::class, 'store'])
    ->middleware(['auth', 'throttle:6,1'])
    ->name('verification.send');

Route::get('/confirm-password', [ConfirmablePasswordController::class, 'show'])
    ->middleware('auth')
    ->name('password.confirm');
Route::post('/confirm-password', [ConfirmablePasswordController::class, 'store'])
    ->middleware('auth');

// Redirect homepage to Dashboard
Route::get('/', function () {
    return redirect()->route('dashboard');
});

// Dashboard
Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware('auth')
    ->name('dashboard');

// Disposal Manifests
Route::resource('disposal-manifests', DisposalManifestController::class);

// Disposal Facilities
Route::resource('disposal-facilities', DisposalFacilityController::class);

// Waste Categories
Route::resource('waste-categories', WasteCategoryController::class);
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
