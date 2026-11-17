<?php

<<<<<<< HEAD
=======
declare(strict_types=1);

>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
namespace App\Http\Controllers;

use App\Models\DisposalFacility;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
<<<<<<< HEAD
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
=======

class DisposalFacilityController extends Controller
{
    public function index()
    {
        $facilities = DisposalFacility::orderBy('id', 'desc')
            ->paginate(10);

        return view('disposal-facilities.index', compact('facilities'));
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
    }

    public function create()
    {
<<<<<<< HEAD
        return Inertia::render('DisposalFacilities/Create');
=======
        return view('disposal-facilities.create');
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
<<<<<<< HEAD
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
=======
            'name' => 'required|string|max:255',
            'permit_number' => 'required|string|max:100',
            'is_active' => 'required|boolean',
        ]);

        $validated['name'] = trim($validated['name']);
        $validated['permit_number'] = strtoupper(
            trim($validated['permit_number'])
        );

        $validated['is_active'] = $request->boolean('is_active');

        if (DisposalFacility::where(
            'permit_number',
            $validated['permit_number']
        )->exists()) {
            return back()
                ->withErrors([
                    'permit_number' => 'Permit number already exists.'
                ])
                ->withInput();
        }

        DisposalFacility::create($validated);

        return redirect()
            ->route('disposal-facilities.index')
            ->with('success', 'Facility added successfully!');
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
    }

    public function show(DisposalFacility $disposalFacility)
    {
<<<<<<< HEAD
        $disposalFacility->load('disposalManifests.wasteCategory');

        return Inertia::render('DisposalFacilities/Show', [
            'facility' => $disposalFacility,
        ]);
=======
        return view('disposal-facilities.show', compact('disposalFacility'));
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
    }

    public function edit(DisposalFacility $disposalFacility)
    {
<<<<<<< HEAD
        return Inertia::render('DisposalFacilities/Edit', [
            'facility' => $disposalFacility,
        ]);
=======
        return view('disposal-facilities.edit', compact('disposalFacility'));
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
    }

    public function update(Request $request, DisposalFacility $disposalFacility)
    {
        $validated = $request->validate([
<<<<<<< HEAD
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
=======
            'name' => 'required|string|max:255',
            'permit_number' => [
                'required',
                'string',
                'max:100',
                Rule::unique('disposal_facilities', 'permit_number')
                    ->ignore($disposalFacility->id),
            ],
            'is_active' => 'required|boolean',
        ]);

        $validated['name'] = trim($validated['name']);
        $validated['permit_number'] = strtoupper(
            trim($validated['permit_number'])
        );

        $validated['is_active'] = $request->boolean('is_active');

        $disposalFacility->update($validated);

        return redirect()
            ->route('disposal-facilities.index')
            ->with('success', 'Facility updated successfully!');
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
    }

    public function destroy(DisposalFacility $disposalFacility)
    {
<<<<<<< HEAD
        if ($disposalFacility->disposalManifests()->exists()) {
            return back()->withErrors([
                'facility' => 'Cannot delete a facility with existing manifests.',
            ]);
        }

        $disposalFacility->delete();

        return redirect()->route('disposal-facilities.index')
            ->with('success', 'Disposal facility deleted successfully.');
=======
        $disposalFacility->delete();

        return redirect()
            ->route('disposal-facilities.index')
            ->with('success', 'Facility deleted successfully!');
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
    }
}
