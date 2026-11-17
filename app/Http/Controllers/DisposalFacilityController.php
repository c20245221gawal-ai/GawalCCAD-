<?php

namespace App\Http\Controllers;

use App\Models\DisposalFacility;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class DisposalFacilityController extends Controller
{
    public function index(Request $request)
    {
        $search = trim($request->input('search', ''));

        $facilities = DisposalFacility::query()
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('permit_number', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('DisposalFacilities/Index', [
            'facilities' => $facilities,
            'filters' => ['search' => $search],
        ]);
    }

    public function create()
    {
        return Inertia::render('DisposalFacilities/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'permit_number' => [
                'required', 'string', 'max:100',
                'unique:disposal_facilities,permit_number',
            ],
            'is_active' => ['required', 'boolean'],
        ]);

        $validated['permit_number'] = strtoupper($validated['permit_number']);

        DisposalFacility::create($validated);

        return redirect()->route('disposal-facilities.index')
            ->with('success', 'Disposal facility created successfully.');
    }

    public function show(DisposalFacility $disposalFacility)
    {
        $disposalFacility->load('disposalManifests.wasteCategory');

        return Inertia::render('DisposalFacilities/Show', [
            'facility' => $disposalFacility,
        ]);
    }

    public function edit(DisposalFacility $disposalFacility)
    {
        return Inertia::render('DisposalFacilities/Edit', [
            'facility' => $disposalFacility,
        ]);
    }

    public function update(Request $request, DisposalFacility $disposalFacility)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'permit_number' => [
                'required', 'string', 'max:100',
                Rule::unique('disposal_facilities', 'permit_number')
                    ->ignore($disposalFacility->id),
            ],
            'is_active' => ['required', 'boolean'],
        ]);

        $validated['permit_number'] = strtoupper($validated['permit_number']);

        $disposalFacility->update($validated);

        return redirect()->route('disposal-facilities.index')
            ->with('success', 'Disposal facility updated successfully.');
    }

    public function destroy(DisposalFacility $disposalFacility)
    {
        if ($disposalFacility->disposalManifests()->exists()) {
            return back()->withErrors([
                'facility' => 'Cannot delete a facility with existing manifests.',
            ]);
        }

        $disposalFacility->delete();

        return redirect()->route('disposal-facilities.index')
            ->with('success', 'Disposal facility deleted successfully.');
    }
}
