<?php

namespace App\Http\Controllers;

use App\Models\DisposalManifest;
use App\Models\DisposalFacility;
use App\Models\WasteCategory;
use App\Models\Generator;
use App\Models\Transporter;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        // Dashboard Statistics
        $totalManifests = DisposalManifest::count();
        $totalFacilities = DisposalFacility::count();
        $totalCategories = WasteCategory::count();
        $totalGenerators = Generator::count();
        $totalTransporters = Transporter::count();

        // Get the latest 5 disposal manifests
        $recentManifests = DisposalManifest::with([
            'generator',
            'wasteCategory',
            'transporter',
            'disposalFacility',
        ])
            ->latest()
            ->take(5)
            ->get();

        $recentFacilities = DisposalFacility::query()
            ->latest()
            ->take(5)
            ->get(['id', 'name', 'permit_number', 'is_active']);

        // Return Dashboard Page
        return Inertia::render('dashboard', [
            'totalManifests' => $totalManifests,
            'totalFacilities' => $totalFacilities,
            'totalCategories' => $totalCategories,
            'totalGenerators' => $totalGenerators,
            'totalTransporters' => $totalTransporters,
            'recentManifests' => $recentManifests,
            'recentFacilities' => $recentFacilities,
        ]);
    }
}
