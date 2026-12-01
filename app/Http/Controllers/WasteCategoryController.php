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
        $search = trim((string) $request->input('search', ''));

        $categories = WasteCategory::query()
            ->withCount('disposalManifests')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('code', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%")
                        ->orWhere('hazard_class', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('WasteCategories/Index', [
            'categories' => $categories,
            'filters' => ['search' => $search],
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
        $wasteCategory->load([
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
        if ($wasteCategory->disposalManifests()->exists()) {
            return back()->withErrors([
                'category' => 'Cannot delete a category with existing disposal manifests.',
            ]);
        }

        $wasteCategory->delete();

        return redirect()
            ->route('waste-categories.index')
            ->with('success', 'Waste category deleted successfully.');
    }
}
