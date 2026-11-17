<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
<<<<<<< HEAD
use Illuminate\Validation\Rules\Password;
=======
use Illuminate\Validation\Rules;
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
<<<<<<< HEAD
=======
    /**
     * Show the registration page.
     */
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
    public function create(): Response
    {
        return Inertia::render('auth/register');
    }

<<<<<<< HEAD
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
=======
    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
        ]);

        event(new Registered($user));

        Auth::login($user);

<<<<<<< HEAD
        return redirect(route('dashboard', absolute: false));
=======
        return to_route('dashboard');
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
    }
}
