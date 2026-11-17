<?php

namespace App\Http\Controllers;

use App\Models\Generator;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class GeneratorController extends Controller
{
    public function index(Request $request)
    {
        $search = trim($request->input('search', ''));

        $generators = Generator::query()
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('company_name', 'like', "%{$search}%")
                      ->orWhere('permit_number', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Generators/Index', [
            'generators' => $generators,
            'filters' => ['search' => $search],
        ]);
    }

    public function create()
    {
        return Inertia::render('Generators/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'company_name' => ['required', 'string', 'max:255'],
            'permit_number' => [
                'required', 'string', 'max:100',
                'regex:/^[A-Za-z0-9-]+$/',
                'unique:generators,permit_number',
            ],
        ]);

        $validated['permit_number'] = strtoupper($validated['permit_number']);

        Generator::create($validated);

        return redirect()->route('generators.index')
            ->with('success', 'Generator created successfully.');
    }

    public function show(Generator $generator)
    {
        $generator->load('disposalManifests.wasteCategory');

        return Inertia::render('Generators/Show', [
            'generator' => $generator,
        ]);
    }

    public function edit(Generator $generator)
    {
        return Inertia::render('Generators/Edit', [
            'generator' => $generator,
        ]);
    }

    public function update(Request $request, Generator $generator)
    {
        $validated = $request->validate([
            'company_name' => ['required', 'string', 'max:255'],
            'permit_number' => [
                'required', 'string', 'max:100',
                'regex:/^[A-Za-z0-9-]+$/',
                Rule::unique('generators', 'permit_number')
                    ->ignore($generator->id),
            ],
        ]);

        $validated['permit_number'] = strtoupper($validated['permit_number']);

        $generator->update($validated);

        return redirect()->route('generators.index')
            ->with('success', 'Generator updated successfully.');
    }

    public function destroy(Generator $generator)
    {
        if ($generator->disposalManifests()->exists()) {
            return back()->withErrors([
                'generator' => 'Cannot delete a generator with existing manifests.',
            ]);
        }

        $generator->delete();

        return redirect()->route('generators.index')
            ->with('success', 'Generator deleted successfully.');
    }
}
