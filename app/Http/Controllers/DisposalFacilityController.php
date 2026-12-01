<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\DisposalFacility;
use App\Services\WasteManagementService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class DisposalFacilityController extends Controller
{
    public function __construct(
        private readonly WasteManagementService $service
    ) {
    }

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
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('DisposalFacilities/Index', [
            'facilities' => $facilities,
            'filters' => [
                'search' => $search,
                'status' => $status,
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
    public function store(Request $request): RedirectResponse
    {
        $this->normalizeFacilityInput($request);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'permit_number' => [
                'required',
                'string',
                'max:100',
                'unique:disposal_facilities,permit_number',
            ],
            'address' => ['nullable', 'string', 'max:1000'],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'contact_number' => ['nullable', 'string', 'max:13', 'regex:/^(?:09\d{9}|\+639\d{9})$/'],
            'permit_expiration_date' => ['nullable', 'date_format:Y-m-d'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('is_active', $validated)) {
            $validated['is_active'] = $request->boolean('is_active');
        }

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
        $disposalFacility->setAttribute(
            'permit_is_expired',
            $disposalFacility->permit_expiration_date !== null
                && $disposalFacility->permit_expiration_date->lt(today())
        );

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
        Request $request,
        DisposalFacility $disposalFacility
    ): RedirectResponse {
        $this->normalizeFacilityInput($request);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'permit_number' => [
                'required',
                'string',
                'max:100',
                Rule::unique('disposal_facilities', 'permit_number')
                    ->ignore($disposalFacility->id),
            ],
            'address' => ['nullable', 'string', 'max:1000'],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'contact_number' => ['nullable', 'string', 'max:13', 'regex:/^(?:09\d{9}|\+639\d{9})$/'],
            'permit_expiration_date' => ['nullable', 'date_format:Y-m-d'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('is_active', $validated)) {
            $validated['is_active'] = $request->boolean('is_active');
        }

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

    private function normalizeFacilityInput(Request $request): void
    {
        $name = $request->input('name');
        $permitNumber = $request->input('permit_number');

        $request->merge([
            'name' => is_string($name) ? trim($name) : $name,
            'permit_number' => is_string($permitNumber)
                ? strtoupper(trim($permitNumber))
                : $permitNumber,
        ]);

        foreach (['address', 'contact_person', 'contact_number'] as $field) {
            $value = $request->input($field);
            if (is_string($value)) {
                $trimmed = trim($value);
                $request->merge([$field => $trimmed !== '' ? $trimmed : null]);
            }
        }
    }
}
