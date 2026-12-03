<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreDisposalManifestRequest;
use App\Http\Requests\UpdateDisposalManifestRequest;
use App\Models\DisposalFacility;
use App\Models\DisposalManifest;
use App\Models\Generator;
use App\Models\Transporter;
use App\Models\WasteCategory;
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
        $searchInput = $request->input('search', '');
        $search = is_string($searchInput) ? trim($searchInput) : '';
        $statusInput = $request->input('status', '');
        $status = is_string($statusInput)
            && in_array($statusInput, ['pending', 'compliant', 'non-compliant'], true)
                ? $statusInput
                : '';
        $transporterId = $this->positiveInteger($request->input('transporter_id'));
        $facilityId = $this->positiveInteger($request->input('disposal_facility_id'));
        $pickupDateInput = $request->input('pickup_date', '');
        $pickupDate = is_string($pickupDateInput)
            && preg_match('/^\d{4}-\d{2}-\d{2}$/', $pickupDateInput)
                ? $pickupDateInput
                : '';

        $query = DisposalManifest::with([
            'generator',
            'wasteCategory',
            'transporter',
            'disposalFacility',
        ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($matches) use ($search) {
                    $matches->where(function ($fields) use ($search) {
                        $fields->where('manifest_number', 'like', "%{$search}%")
                            ->orWhere('container_type', 'like', "%{$search}%")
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
                        ->orWhereHas('disposalFacility', function ($related) use ($search) {
                            $related->where('name', 'like', "%{$search}%")
                                ->orWhere('permit_number', 'like', "%{$search}%");
                        });
                });
            })
            ->when(
                $status !== '',
                fn ($query) => $query->whereRaw('LOWER(compliance_status) = ?', [$status])
            )
            ->when($transporterId !== null, fn ($query) => $query->where('transporter_id', $transporterId))
            ->when($facilityId !== null, fn ($query) => $query->where('disposal_facility_id', $facilityId))
            ->when($pickupDate !== '', fn ($query) => $query->whereDate('pickup_date', $pickupDate))
            ->latest();

        $manifests = $query->paginate(10)->withQueryString();

        return Inertia::render('DisposalManifests/Index', [
            'manifests' => $manifests,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'transporter_id' => $transporterId,
                'disposal_facility_id' => $facilityId,
                'pickup_date' => $pickupDate,
            ],
            'transporters' => $this->transporterOptions(false),
            'facilities' => $this->facilityOptions(false),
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
            'transporters' => $this->transporterOptions(),
            'facilities' => $this->facilityOptions(),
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
            'transporters' => $this->transporterOptions(),
            'facilities' => $this->facilityOptions(),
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
        $this->service->deleteDisposalManifest($disposalManifest);

        return redirect()
            ->route('disposal-manifests.index')
            ->with('success', 'Disposal manifest deleted successfully.');
    }

    private function transporterOptions(bool $activeOnly = true)
    {
        return Transporter::query()
            ->when($activeOnly, fn ($query) => $query->where('is_active', true))
            ->orderBy('id')
            ->get()
            ->map(fn (Transporter $transporter) => [
                'id' => $transporter->id,
                'transporter_name' => $transporter->name,
                'license_number' => $transporter->license_number,
                'authorized_hazard_class' => $transporter->hazard_class,
                'authorized_hazard_classes' => $transporter->authorizedHazardClasses(),
                'is_active' => $transporter->is_active,
                'label' => $transporter->name.' — '.$transporter->license_number
                    .($transporter->is_active ? '' : ' (Inactive)'),
            ])
            ->values();
    }

    private function facilityOptions(bool $eligibleOnly = true)
    {
        return DisposalFacility::query()
            ->when($eligibleOnly, function ($query) {
                $query->where('is_active', true)
                    ->where(function ($query) {
                        $query->whereNull('permit_expiration_date')
                            ->orWhereDate('permit_expiration_date', '>=', today());
                    });
            })
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'permit_number',
                'facility_type',
                'address',
                'permit_expiration_date',
                'is_active',
            ])
            ->map(function (DisposalFacility $facility) {
                $suffix = ! $facility->is_active
                    ? ' (Inactive)'
                    : ($facility->permit_is_expired ? ' (Expired permit)' : '');

                return [
                    'id' => $facility->id,
                    'name' => $facility->name,
                    'permit_number' => $facility->permit_number,
                    'facility_type' => $facility->facility_type,
                    'address' => $facility->address,
                    'permit_expiration_date' => $facility->permit_expiration_date,
                    'permit_status' => $facility->permit_status,
                    'label' => $facility->name.' — '.$facility->permit_number.$suffix,
                ];
            })
            ->values();
    }

    private function positiveInteger(mixed $value): ?int
    {
        if (! is_string($value) && ! is_int($value)) {
            return null;
        }

        $validated = filter_var($value, FILTER_VALIDATE_INT);

        return $validated !== false && $validated > 0 ? $validated : null;
    }
}
