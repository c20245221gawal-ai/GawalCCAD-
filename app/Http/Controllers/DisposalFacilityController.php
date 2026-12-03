<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreDisposalFacilityRequest;
use App\Http\Requests\UpdateDisposalFacilityRequest;
use App\Models\DisposalFacility;
use App\Services\WasteManagementService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DisposalFacilityController extends Controller
{
    public function __construct(
        private readonly WasteManagementService $service
    ) {}

    /**
     * Display all disposal facilities.
     */
    public function index(Request $request): Response
    {
        $searchInput = $request->input('search', '');
        $search = is_string($searchInput) ? trim($searchInput) : '';
        $statusInput = $request->input('status', '');
        $status = is_string($statusInput)
            && in_array($statusInput, ['active', 'inactive'], true)
                ? $statusInput
                : '';
        $permitStatusInput = $request->input('permit_status', '');
        $permitStatus = is_string($permitStatusInput)
            && $permitStatusInput === 'expired'
                ? $permitStatusInput
                : '';

        $facilities = DisposalFacility::query()
            ->withCount('disposalManifests')
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('permit_number', 'like', "%{$search}%")
                        ->orWhere('address', 'like', "%{$search}%")
                        ->orWhere('contact_person', 'like', "%{$search}%");
                });
            })
            ->when(
                $status !== '',
                fn ($query) => $query->where('is_active', $status === 'active')
            )
            ->when(
                $permitStatus === 'expired',
                fn ($query) => $query
                    ->whereNotNull('permit_expiration_date')
                    ->whereDate('permit_expiration_date', '<', today())
            )
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('DisposalFacilities/Index', [
            'facilities' => $facilities,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'permit_status' => $permitStatus,
            ],
        ]);
    }

    /**
     * Show the form for creating a facility.
     */
    public function create(): Response
    {
        return Inertia::render('DisposalFacilities/Create');
    }

    /**
     * Store a newly created facility.
     */
    public function store(StoreDisposalFacilityRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->service->createDisposalFacility($validated);

        return redirect()
            ->route('disposal-facilities.index')
            ->with('success', 'Disposal facility created successfully.');
    }

    /**
     * Display a specific facility.
     */
    public function show(
        DisposalFacility $disposalFacility
    ): Response {
        $disposalFacility
            ->loadCount('disposalManifests')
            ->load([
                'disposalManifests' => fn ($query) => $query
                    ->with('wasteCategory')
                    ->latest()
                    ->limit(5),
            ]);

        return Inertia::render('DisposalFacilities/Show', [
            'facility' => $disposalFacility,
        ]);
    }

    /**
     * Show the form for editing a facility.
     */
    public function edit(
        DisposalFacility $disposalFacility
    ): Response {
        return Inertia::render('DisposalFacilities/Edit', [
            'facility' => $disposalFacility,
        ]);
    }

    /**
     * Update an existing facility.
     */
    public function update(
        UpdateDisposalFacilityRequest $request,
        DisposalFacility $disposalFacility
    ): RedirectResponse {
        $validated = $request->validated();

        $this->service->updateDisposalFacility($disposalFacility, $validated);

        return redirect()
            ->route('disposal-facilities.index')
            ->with('success', 'Disposal facility updated successfully.');
    }

    /**
     * Delete a facility.
     */
    public function destroy(
        DisposalFacility $disposalFacility
    ): RedirectResponse {
        $this->service->deleteDisposalFacility($disposalFacility);

        return redirect()
            ->route('disposal-facilities.index')
            ->with('success', 'Disposal facility deleted successfully.');
    }
}
