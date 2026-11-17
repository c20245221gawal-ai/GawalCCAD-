<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreWasteCategoryRequest;
use App\Http\Requests\UpdateWasteCategoryRequest;
use App\Models\WasteCategory;
use App\Services\WasteManagementService;
use Inertia\Inertia;

class WasteCategoryController extends Controller
{
    protected WasteManagementService $service;

    public function __construct(WasteManagementService $service)
    {
        $this->service = $service;
    }

    // Display all waste categories
    public function index()
    {
        $categories = WasteCategory::latest()
            ->paginate(10);

        return Inertia::render('WasteCategories/Index', [
            'categories' => $categories,
        ]);
    }

    // Show create page
    public function create()
    {
        return Inertia::render('WasteCategories/Create');
    }

    // Store new waste category
    public function store(StoreWasteCategoryRequest $request)
    {
        $this->service->createWasteCategory(
            $request->validated()
        );

        return redirect()
            ->route('waste-categories.index')
            ->with('success', 'Waste category created successfully.');
    }

    // Update existing waste category
    public function update(
        UpdateWasteCategoryRequest $request,
        $id
    ) {
        $this->service->updateWasteCategory(
            $id,
            $request->validated()
        );

        return redirect()
            ->route('waste-categories.index')
            ->with('success', 'Waste category updated successfully.');
    }
}
