<?php

namespace App\Http\Controllers;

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
