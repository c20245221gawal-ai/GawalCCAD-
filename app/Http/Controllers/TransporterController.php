<?php

namespace App\Http\Controllers;

use App\Models\Transporter;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class TransporterController extends Controller
{
    public function index(Request $request)
    {
        $search = trim($request->input('search', ''));

        $transporters = Transporter::query()
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('transporter_name', 'like', "%{$search}%")
                      ->orWhere('license_number', 'like', "%{$search}%")
                      ->orWhere('authorized_hazard_class', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Transporters/Index', [
            'transporters' => $transporters,
            'filters' => ['search' => $search],
        ]);
    }

    public function create()
    {
        return Inertia::render('Transporters/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'transporter_name' => ['required', 'string', 'max:255'],
            'license_number' => [
                'required', 'string', 'max:100',
                'unique:transporters,license_number',
            ],
            'authorized_hazard_class' => ['required', 'string', 'max:100'],
            'is_active' => ['required', 'boolean'],
        ]);

        $validated['license_number'] = strtoupper($validated['license_number']);

        Transporter::create($validated);

        return redirect()->route('transporters.index')
            ->with('success', 'Transporter created successfully.');
    }

    public function show(Transporter $transporter)
    {
        $transporter->load('disposalManifests.wasteCategory');

        return Inertia::render('Transporters/Show', [
            'transporter' => $transporter,
        ]);
    }

    public function edit(Transporter $transporter)
    {
        return Inertia::render('Transporters/Edit', [
            'transporter' => $transporter,
        ]);
    }

    public function update(Request $request, Transporter $transporter)
    {
        $validated = $request->validate([
            'transporter_name' => ['required', 'string', 'max:255'],
            'license_number' => [
                'required', 'string', 'max:100',
                Rule::unique('transporters', 'license_number')
                    ->ignore($transporter->id),
            ],
            'authorized_hazard_class' => ['required', 'string', 'max:100'],
            'is_active' => ['required', 'boolean'],
        ]);

        $validated['license_number'] = strtoupper($validated['license_number']);

        $transporter->update($validated);

        return redirect()->route('transporters.index')
            ->with('success', 'Transporter updated successfully.');
    }

    public function destroy(Transporter $transporter)
    {
        if ($transporter->disposalManifests()->exists()) {
            return back()->withErrors([
                'transporter' => 'Cannot delete a transporter with existing manifests.',
            ]);
        }

        $transporter->delete();

        return redirect()->route('transporters.index')
            ->with('success', 'Transporter deleted successfully.');
    }
}
