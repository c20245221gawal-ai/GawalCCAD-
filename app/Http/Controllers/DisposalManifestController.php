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
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DisposalManifestController extends Controller
{
    protected WasteManagementService $service;

    public function __construct(WasteManagementService $service)
    {
        $this->service = $service;
    }

    /**
     * Display all disposal manifests.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', '');

        $query = DisposalManifest::with([
            'generator',
            'wasteCategory',
            'transporter',
            'disposalFacility',
        ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($matches) use ($search) {
                    $matches->where(function ($fields) use ($search) {
                        $fields->where('container_type', 'like', "%{$search}%")
                            ->orWhere('compliance_status', 'like', "%{$search}%");

                        if (ctype_digit($search)) {
                            $fields->orWhere('id', (int) $search);
                        }
                    })
                        ->orWhereHas('generator', function ($related) use ($search) {
                            $related->where('company_name', 'like', "%{$search}%")
                                ->orWhere('permit_number', 'like', "%{$search}%");
                        })
                        ->orWhereHas('wasteCategory', function ($related) use ($search) {
                            $related->where('code', 'like', "%{$search}%")
                                ->orWhere('name', 'like', "%{$search}%");
                        })
                        ->orWhereHas('transporter', function ($related) use ($search) {
                            $related->where('name', 'like', "%{$search}%")
                                ->orWhere('license_number', 'like', "%{$search}%");
                        })
                        ->orWhereHas('disposalFacility', function ($related) use ($search) {
                            $related->where('name', 'like', "%{$search}%")
                                ->orWhere('permit_number', 'like', "%{$search}%");
                        });
                });
            })
            ->when(
                in_array($status, ['pending', 'compliant', 'non-compliant'], true),
                fn ($query) => $query->where('compliance_status', $status)
            )
            ->latest();

        $manifests = $query->paginate(10)->withQueryString();

        return Inertia::render('DisposalManifests/Index', [
            'manifests' => $manifests,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    /**
     * Show the create form.
     */
    public function create(): Response
    {
        return Inertia::render('DisposalManifests/Create', [
            'generators' => Generator::query()
                ->orderBy('company_name')
                ->get(['id', 'company_name']),
            'categories' => WasteCategory::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'code', 'name', 'hazard_class', 'fee_per_kg']),
            'transporters' => Transporter::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'hazard_class']),
            'facilities' => DisposalFacility::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    /**
     * Store a new disposal manifest.
     */
    public function store(
        StoreDisposalManifestRequest $request
    ): RedirectResponse {
        $this->service->createDisposalManifest(
            $request->validated()
        );

        return redirect()
            ->route('disposal-manifests.index')
            ->with('success', 'Disposal manifest created successfully.');
    }

    /**
     * Display a specific disposal manifest.
     */
    public function show(
        DisposalManifest $disposalManifest
    ): Response {
        $disposalManifest->load([
            'generator',
            'wasteCategory',
            'transporter',
            'disposalFacility',
        ]);

        return Inertia::render('DisposalManifests/Show', [
            'manifest' => $disposalManifest,
        ]);
    }

    /**
     * Show the edit form.
     */
    public function edit(
        DisposalManifest $disposalManifest
    ): Response {
        return Inertia::render('DisposalManifests/Edit', [
            'manifest' => $disposalManifest->load([
                'generator',
                'wasteCategory',
                'transporter',
                'disposalFacility',
            ]),
            'generators' => Generator::query()
                ->orderBy('company_name')
                ->get(['id', 'company_name']),
            'categories' => WasteCategory::query()
                ->orderBy('name')
                ->get(['id', 'code', 'name', 'hazard_class', 'fee_per_kg', 'is_active']),
            'transporters' => Transporter::query()
                ->orderBy('name')
                ->get(['id', 'name', 'hazard_class', 'is_active']),
            'facilities' => DisposalFacility::query()
                ->orderBy('name')
                ->get(['id', 'name', 'is_active']),
        ]);
    }

    /**
     * Update an existing disposal manifest.
     */
    public function update(
        UpdateDisposalManifestRequest $request,
        DisposalManifest $disposalManifest
    ): RedirectResponse {
        $this->service->updateDisposalManifest(
            $disposalManifest->id,
            $request->validated()
        );

        return redirect()
            ->route('disposal-manifests.index')
            ->with('success', 'Disposal manifest updated successfully.');
    }

    /**
     * Delete a disposal manifest.
     */
    public function destroy(
        DisposalManifest $disposalManifest
    ): RedirectResponse {
        $disposalManifest->delete();

        return redirect()
            ->route('disposal-manifests.index')
            ->with('success', 'Disposal manifest deleted successfully.');
    }
}
