<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreWasteCategoryRequest;
use App\Http\Requests\UpdateWasteCategoryRequest;
use App\Models\WasteCategory;
use App\Services\WasteManagementService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WasteCategoryController extends Controller
{
    protected WasteManagementService $service;

    public function __construct(WasteManagementService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request): Response
    {
        $searchInput = $request->input('search', '');
        $search = is_string($searchInput) ? trim($searchInput) : '';
        $hazardInput = $request->input('hazard_class', '');
        $hazardClass = is_string($hazardInput) ? trim($hazardInput) : '';
        $statusInput = $request->input('status', '');
        $status = is_string($statusInput)
            && in_array($statusInput, ['active', 'inactive'], true)
                ? $statusInput
                : '';
        $sortInput = $request->input('sort', 'name');
        $sort = is_string($sortInput)
            && in_array($sortInput, ['code', 'name', 'hazard_class', 'fee_per_kg', 'is_active'], true)
                ? $sortInput
                : 'name';
        $directionInput = $request->input('direction', 'asc');
        $direction = is_string($directionInput) && $directionInput === 'desc'
            ? 'desc'
            : 'asc';

        $categories = WasteCategory::query()
            ->withCount('disposalManifests')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('code', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%");
                });
            })
            ->when(
                $hazardClass !== '',
                fn ($query) => $query->where('hazard_class', $hazardClass)
            )
            ->when(
                $status !== '',
                fn ($query) => $query->where('is_active', $status === 'active')
            )
            ->orderBy($sort, $direction)
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('WasteCategories/Index', [
            'categories' => $categories,
            'hazardClasses' => WasteCategory::query()
                ->whereNotNull('hazard_class')
                ->distinct()
                ->orderBy('hazard_class')
                ->pluck('hazard_class'),
            'filters' => [
                'search' => $search,
                'hazard_class' => $hazardClass,
                'status' => $status,
                'sort' => $sort,
                'direction' => $direction,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('WasteCategories/Create');
    }

    public function store(
        StoreWasteCategoryRequest $request
    ): RedirectResponse {
        $this->service->createWasteCategory(
            $request->validated()
        );

        return redirect()
            ->route('waste-categories.index')
            ->with('success', 'Waste category created successfully.');
    }

    public function show(WasteCategory $wasteCategory): Response
    {
        $wasteCategory
            ->loadCount('disposalManifests')
            ->load([
                'disposalManifests.generator',
                'disposalManifests.transporter',
                'disposalManifests.disposalFacility',
            ]);

        return Inertia::render('WasteCategories/Show', [
            'category' => $wasteCategory,
        ]);
    }

    public function edit(WasteCategory $wasteCategory): Response
    {
        return Inertia::render('WasteCategories/Edit', [
            'category' => $wasteCategory,
        ]);
    }

    public function update(
        UpdateWasteCategoryRequest $request,
        WasteCategory $wasteCategory
    ): RedirectResponse {
        $this->service->updateWasteCategory(
            $wasteCategory->id,
            $request->validated()
        );

        return redirect()
            ->route('waste-categories.index')
            ->with('success', 'Waste category updated successfully.');
    }

    public function destroy(
        WasteCategory $wasteCategory
    ): RedirectResponse {
        $this->service->deleteWasteCategory($wasteCategory);

        return redirect()
            ->route('waste-categories.index')
            ->with('success', 'Waste category deleted successfully.');
    }
}
