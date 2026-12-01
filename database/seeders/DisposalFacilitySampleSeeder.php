<?php

namespace Database\Seeders;

use App\Models\DisposalFacility;
use Illuminate\Database\Seeder;

class DisposalFacilitySampleSeeder extends Seeder
{
    public function run(): void
    {
        // Fictional test data only; these are not real facilities or official permits.
        $facilities = [
            [
                'name' => 'Green Earth Waste Treatment Center',
                'permit_number' => 'SAMPLE-EMB-2026-001',
                'address' => 'Brgy. Calawisan, Lapu-Lapu City, Cebu',
                'contact_person' => 'Juan Dela Cruz',
                'contact_number' => '09171234567',
                'permit_expiration_date' => '2027-12-31',
                'is_active' => true,
            ],
            [
                'name' => 'EcoSafe Hazardous Waste Management',
                'permit_number' => 'SAMPLE-EMB-2026-002',
                'address' => 'Brgy. Mactan, Lapu-Lapu City, Cebu',
                'contact_person' => 'Maria Santos',
                'contact_number' => '09181234567',
                'permit_expiration_date' => '2028-06-30',
                'is_active' => true,
            ],
            [
                'name' => 'Clean Future Disposal Center',
                'permit_number' => 'SAMPLE-EMB-2026-003',
                'address' => 'Brgy. Basak, Mandaue City, Cebu',
                'contact_person' => 'Roberto Garcia',
                'contact_number' => '09201234567',
                'permit_expiration_date' => '2027-09-15',
                'is_active' => true,
            ],
            [
                'name' => 'SafeWaste Treatment Solutions',
                'permit_number' => 'SAMPLE-EMB-2026-004',
                'address' => 'Brgy. Tayud, Consolacion, Cebu',
                'contact_person' => 'Ana Reyes',
                'contact_number' => '09351234567',
                'permit_expiration_date' => '2028-03-20',
                'is_active' => true,
            ],
            [
                'name' => 'GreenLife Waste Disposal Facility',
                'permit_number' => 'SAMPLE-EMB-2026-005',
                'address' => 'Brgy. Poblacion, Talisay City, Cebu',
                'contact_person' => 'Pedro Ramos',
                'contact_number' => '09451234567',
                'permit_expiration_date' => '2026-05-30',
                'is_active' => false,
            ],
        ];

        foreach ($facilities as $facility) {
            DisposalFacility::updateOrCreate(
                ['permit_number' => $facility['permit_number']],
                $facility
            );
        }
    }
}
