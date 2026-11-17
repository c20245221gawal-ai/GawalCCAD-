<?php

namespace App\Http\Controllers;

<<<<<<< HEAD
use App\Http\Requests\StoreDisposalManifestRequest;
use App\Http\Requests\UpdateDisposalManifestRequest;
use App\Models\DisposalManifest;
use App\Models\Generator;
use App\Models\WasteCategory;
use App\Models\Transporter;
use App\Models\DisposalFacility;
use App\Services\WasteManagementService;
use Inertia\Inertia;

class DisposalManifestController extends Controller
{
    protected WasteManagementService $service;

    public function __construct(WasteManagementService $service)
    {
        $this->service = $service;
    }

    // Display all disposal manifests
    public function index()
    {
        $manifests = DisposalManifest::with([
            'generator',
            'wasteCategory',
            'transporter',
            'disposalFacility',
        ])
        ->latest()
        ->paginate(10);

        return Inertia::render('DisposalManifests/Index', [
            'manifests' => $manifests,
        ]);
    }

    // Show create page with dependencies
    public function create()
    {
        return Inertia::render('DisposalManifests/Create', [
            'generators' => Generator::all(),
            'categories' => WasteCategory::all(),
            'transporters' => Transporter::all(),
            'facilities' => DisposalFacility::all(),
        ]);
    }

    // Store new disposal manifest
    public function store(StoreDisposalManifestRequest $request)
    {
        $this->service->createDisposalManifest(
            $request->validated()
        );

        return redirect()
            ->route('disposal-manifests.index')
            ->with('success', 'Disposal manifest created successfully.');
    }

    // Update existing disposal manifest
    public function update(
        UpdateDisposalManifestRequest $request,
        $id
    ) {
        $this->service->updateDisposalManifest(
            $id,
            $request->validated()
        );

        return redirect()
            ->route('disposal-manifests.index')
            ->with('success', 'Disposal manifest updated successfully.');
    }
}
=======
use App\Models\DisposalManifest;
use App\Models\DisposalFacility;
use App\Models\Generator;
use App\Models\Transporter;
use App\Models\WasteCategory;
use App\Http\Requests\StoreDisposalManifestRequest;
use App\Http\Requests\UpdateDisposalManifestRequest;

class DisposalManifestController extends Controller
{
    public function index()
    {
        $manifests = DisposalManifest::latest()->paginate(10);

        return view('disposal-manifests.index', compact('manifests'));
    }

    public function create()
    {
        $generators = Generator::all();
        $categories = WasteCategory::all();
        $transporters = Transporter::all();
        $facilities = DisposalFacility::where('is_active', true)->get();

        return view('disposal-manifests.create', compact(
            'generators',
            'categories',
            'transporters',
            'facilities'
        ));
    }

    public function store(StoreDisposalManifestRequest $request)
    {
        $validated = $request->validated();
        $category = WasteCategory::findOrFail($validated['waste_category_id']);
        $validated['processing_fee'] = $category->fee_per_kg * $validated['weight_kg'];

        DisposalManifest::create($validated);

        return redirect()
            ->route('disposal-manifests.index')
            ->with('success', 'Disposal Manifest created successfully!');
    }

    public function show(DisposalManifest $disposalManifest)
    {
        return view('disposal-manifests.show', compact('disposalManifest'));
    }

    public function edit(DisposalManifest $disposalManifest)
    {
        $generators = Generator::all();
        $categories = WasteCategory::all();
        $transporters = Transporter::all();
        $facilities = DisposalFacility::where('is_active', true)->get();

        return view('disposal-manifests.edit', compact(
            'disposalManifest',
            'generators',
            'categories',
            'transporters',
            'facilities'
        ));
    }

    public function update(
        UpdateDisposalManifestRequest $request,
        DisposalManifest $disposalManifest
    )
    {
        $validated = $request->validated();
        $category = WasteCategory::findOrFail($validated['waste_category_id']);
        $validated['processing_fee'] = $category->fee_per_kg * $validated['weight_kg'];

        $disposalManifest->update($validated);

        return redirect()
            ->route('disposal-manifests.index')
            ->with('success', 'Disposal Manifest updated successfully!');
    }

    public function destroy(DisposalManifest $disposalManifest)
    {
        $disposalManifest->delete();

        return redirect()
            ->route('disposal-manifests.index')
            ->with('success', 'Disposal Manifest deleted successfully!');
    }
}
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
