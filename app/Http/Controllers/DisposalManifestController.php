<?php

namespace App\Http\Controllers;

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
