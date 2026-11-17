
<?php

use Illuminate\Support\Facades\DB;

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';

$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// 1. Generator
DB::table('generators')->updateOrInsert(
    ['permit_number' => 'GEN-TEST-001'],
    [
        'company_name' => 'ABC Manufacturing Inc.',
        'created_at' => now(),
        'updated_at' => now()
    ]
);

// 2. Transporter
DB::table('transporters')->updateOrInsert(
    ['license_number' => 'TRN-TEST-001'],
    [
        'transporter_name' => 'SafeHaul Transport Services',
        'authorized_hazard_class' => 'Class 1',
        'is_active' => 1,
        'created_at' => now(),
        'updated_at' => now()
    ]
);

// 3. Waste Category
DB::table('waste_categories')->updateOrInsert(
    ['waste_code' => 'HW-TEST-001'],
    [
        'category_name' => 'Test Hazardous Waste',
        'hazard_class' => 'Class 1',
        'processing_fee_per_kg' => 25.00,
        'created_at' => now(),
        'updated_at' => now()
    ]
);

// 4. Disposal Facility
DB::table('disposal_facilities')->updateOrInsert(
    ['permit_number' => 'FAC-TEST-001'],
    [
        'name' => 'Safe Disposal Facility',
        'is_active' => 1,
        'created_at' => now(),
        'updated_at' => now()
    ]
);

// 5. Get IDs
$generator = DB::table('generators')
    ->where('permit_number', 'GEN-TEST-001')
    ->value('id');

$transporter = DB::table('transporters')
    ->where('license_number', 'TRN-TEST-001')
    ->value('id');

$category = DB::table('waste_categories')
    ->where('waste_code', 'HW-TEST-001')
    ->value('id');

$facility = DB::table('disposal_facilities')
    ->where('permit_number', 'FAC-TEST-001')
    ->value('id');

// 6. Disposal Manifest
DB::table('disposal_manifests')->updateOrInsert(
    ['manifest_number' => 'MAN-TEST-001'],
    [
        'generator_id' => $generator,
        'waste_category_id' => $category,
        'transporter_id' => $transporter,
        'disposal_facility_id' => $facility,
        'container_type' => 'Steel Drum',
        'weight_kg' => 100.00,
        'pickup_date' => now()->toDateString(),
        'processing_fee' => 2500.00,
        'compliance_status' => 'Pending',
        'created_at' => now(),
        'updated_at' => now()
    ]
);

echo "SUCCESS: Sample data inserted successfully!\n";
