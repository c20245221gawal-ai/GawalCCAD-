<?php

namespace App\Http\Controllers;

<<<<<<< HEAD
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
=======
use App\Models\WasteCategory;
use App\Http\Requests\StoreWasteCategoryRequest;
use App\Http\Requests\UpdateWasteCategoryRequest;

class WasteCategoryController extends Controller
{
    public function index()
    {
        $categories = WasteCategory::latest()->paginate(10);

        return view('waste-categories.index', compact('categories'));
    }

    public function create()
    {
        return view('waste-categories.create');
    }

    public function store(StoreWasteCategoryRequest $request)
    {
        WasteCategory::create($request->validated());

        return redirect()
            ->route('waste-categories.index')
            ->with('success', 'Waste Category created successfully!');
    }

    public function show(WasteCategory $wasteCategory)
    {
        return view('waste-categories.show', compact('wasteCategory'));
    }

    public function edit(WasteCategory $wasteCategory)
    {
        return view('waste-categories.edit', compact('wasteCategory'));
    }

    public function update(
        UpdateWasteCategoryRequest $request,
        WasteCategory $wasteCategory
    )
    {
        $wasteCategory->update($request->validated());

        return redirect()
            ->route('waste-categories.index')
            ->with('success', 'Waste Category updated successfully!');
    }

    public function destroy(WasteCategory $wasteCategory)
    {
        $wasteCategory->delete();

        return redirect()
            ->route('waste-categories.index')
            ->with('success', 'Waste Category deleted successfully!');
    }
}
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
