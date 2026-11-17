<?php

namespace App\Http\Controllers;

<<<<<<< HEAD
use App\Models\Generator;
use App\Models\Transporter;
use App\Models\DisposalManifest;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('dashboard', [
            'generatorCount' => Generator::count(),
            'transporterCount' => Transporter::count(),
            'disposalManifestCount' => DisposalManifest::count(),
        ]);
    }
}
=======
use App\Models\DisposalManifest;
use App\Models\DisposalFacility;
use App\Models\WasteCategory;

class DashboardController extends Controller
{
    public function index()
    {
        $totalManifests = DisposalManifest::count();

        $totalFacilities = DisposalFacility::count();

        $totalCategories = WasteCategory::count();

        $recentManifests = DisposalManifest::latest()->take(5)->get();

        return view('dashboard', compact(
            'totalManifests',
            'totalFacilities',
            'totalCategories',
            'recentManifests'
        ));
    }
}
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
