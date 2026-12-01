<?php

namespace Tests\Feature;

use App\Models\DisposalFacility;
use App\Models\DisposalManifest;
use App\Models\Generator;
use App\Models\Transporter;
use App\Models\User;
use App\Models\WasteCategory;
use Database\Seeders\DisposalFacilitySampleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WasteManagementCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_disposal_facility_crud_and_normalized_permit_uniqueness(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get(route('disposal-facilities.create'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('DisposalFacilities/Create'));

        $this->post(route('disposal-facilities.store'), [
            'name' => 'North Facility',
            'permit_number' => ' permit-001 ',
            'address' => '42 Harbor Road',
            'contact_person' => 'Jordan Lee',
            'contact_number' => '09171234567',
            'permit_expiration_date' => '2027-12-31',
            'is_active' => true,
        ])->assertRedirect(route('disposal-facilities.index'));

        $facility = DisposalFacility::query()->firstOrFail();
        $this->assertSame('PERMIT-001', $facility->permit_number);
        $this->assertSame('42 Harbor Road', $facility->address);
        $this->assertSame('09171234567', $facility->contact_number);
        $this->assertSame('2027-12-31', $facility->permit_expiration_date->format('Y-m-d'));
        $this->assertTrue($facility->is_active);

        $this->post(route('disposal-facilities.store'), [
            'name' => 'Facility Without Expiry',
            'permit_number' => 'PERMIT-NO-EXPIRY',
            'is_active' => true,
        ])->assertRedirect(route('disposal-facilities.index'));
        $facilityWithoutOptionalDetails = DisposalFacility::query()
            ->where('permit_number', 'PERMIT-NO-EXPIRY')
            ->firstOrFail();
        $this->assertNull($facilityWithoutOptionalDetails->address);
        $this->assertNull($facilityWithoutOptionalDetails->contact_person);
        $this->assertNull($facilityWithoutOptionalDetails->contact_number);
        $this->assertNull(
            $facilityWithoutOptionalDetails->permit_expiration_date
        );

        $this->put(route('disposal-facilities.update', $facilityWithoutOptionalDetails), [
            'name' => $facilityWithoutOptionalDetails->name,
            'permit_number' => $facilityWithoutOptionalDetails->permit_number,
            'is_active' => true,
        ])->assertRedirect(route('disposal-facilities.index'));

        $this->post(route('disposal-facilities.store'), [
            'is_active' => true,
        ])->assertSessionHasErrors(['name', 'permit_number']);

        $this->post(route('disposal-facilities.store'), [
            'name' => 'Duplicate Facility',
            'permit_number' => 'permit-001',
            'address' => 'Other Road',
            'contact_person' => 'Taylor Reed',
            'contact_number' => '09181234567',
            'is_active' => true,
        ])->assertSessionHasErrors('permit_number');

        $this->post(route('disposal-facilities.store'), [
            'name' => 'Invalid Contact Facility',
            'permit_number' => 'PERMIT-INVALID',
            'address' => 'Other Road',
            'contact_person' => 'Taylor Reed',
            'contact_number' => 'not-a-phone-number',
            'permit_expiration_date' => 'not-a-date',
            'is_active' => true,
        ])->assertSessionHasErrors(['contact_number', 'permit_expiration_date']);

        $this->get(route('disposal-facilities.index', ['search' => 'Harbor Road']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DisposalFacilities/Index')
                ->where('filters.search', 'Harbor Road')
                ->has('facilities.data', 1));

        $this->get(route('disposal-facilities.index', ['search' => 'Jordan Lee']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->has('facilities.data', 1));

        $this->get(route('disposal-facilities.index', ['search' => 'PERMIT-001']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->has('facilities.data', 1));

        foreach (range(1, 10) as $number) {
            DisposalFacility::query()->create([
                'name' => "Facility {$number}",
                'permit_number' => "PERMIT-{$number}",
                'is_active' => true,
            ]);
        }

        $otherFacility = DisposalFacility::query()
            ->where('permit_number', 'PERMIT-1')
            ->firstOrFail();
        $this->put(route('disposal-facilities.update', $otherFacility), [
            'name' => $otherFacility->name,
            'permit_number' => ' permit-001 ',
            'address' => 'Other Street',
            'contact_person' => 'Sam Taylor',
            'contact_number' => '09181234567',
            'is_active' => true,
        ])->assertSessionHasErrors('permit_number');

        $this->get(route('disposal-facilities.index', ['status' => 'active']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('filters.status', 'active')
                ->where('facilities.total', 12)
                ->has('facilities.data', 10));

        $this->get(route('disposal-facilities.index', ['status' => 'active', 'page' => 2]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('filters.status', 'active')
                ->has('facilities.data', 2));

        $this->get(route('disposal-facilities.show', $facility))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DisposalFacilities/Show')
                ->where('facility.id', $facility->id)
                ->where('facility.permit_is_expired', false));

        $this->get(route('disposal-facilities.edit', $facility))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DisposalFacilities/Edit')
                ->where('facility.id', $facility->id));

        $this->put(route('disposal-facilities.update', $facility), [
            'name' => 'Updated Facility',
            'permit_number' => 'permit-002',
            'address' => '44 Harbor Road',
            'contact_person' => 'Morgan Chen',
            'contact_number' => '09171234568',
            'permit_expiration_date' => '',
            'is_active' => false,
        ])->assertRedirect(route('disposal-facilities.index'));

        $this->assertDatabaseHas('disposal_facilities', [
            'id' => $facility->id,
            'name' => 'Updated Facility',
            'permit_number' => 'PERMIT-002',
            'address' => '44 Harbor Road',
            'contact_person' => 'Morgan Chen',
            'contact_number' => '09171234568',
            'permit_expiration_date' => null,
            'is_active' => false,
        ]);

        $this->get(route('disposal-facilities.index', ['status' => 'inactive']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('filters.status', 'inactive')
                ->has('facilities.data', 1));

        $this->delete(route('disposal-facilities.destroy', $facility))
            ->assertRedirect(route('disposal-facilities.index'));
        $this->assertDatabaseMissing('disposal_facilities', ['id' => $facility->id]);
    }

    public function test_sample_facility_seeder_is_repeatable_and_keeps_unrelated_records(): void
    {
        $this->actingAs(User::factory()->create());

        DisposalFacility::query()->create([
            'name' => 'User Facility',
            'permit_number' => 'USER-OWNED-001',
            'address' => 'User Address',
            'contact_person' => 'User Contact',
            'contact_number' => '09170000000',
            'is_active' => true,
        ]);

        $this->seed(DisposalFacilitySampleSeeder::class);
        $this->seed(DisposalFacilitySampleSeeder::class);

        $this->assertDatabaseCount('disposal_facilities', 6);
        $this->assertDatabaseHas('disposal_facilities', [
            'permit_number' => 'USER-OWNED-001',
            'name' => 'User Facility',
        ]);

        $sampleRecords = [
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

        foreach ($sampleRecords as $sampleRecord) {
            $expectedExpirationDate = $sampleRecord['permit_expiration_date'];
            unset($sampleRecord['permit_expiration_date']);
            $this->assertDatabaseHas('disposal_facilities', $sampleRecord);

            $facility = DisposalFacility::query()
                ->where('permit_number', $sampleRecord['permit_number'])
                ->firstOrFail();
            $this->assertSame(
                $expectedExpirationDate,
                $facility->permit_expiration_date->format('Y-m-d')
            );
        }

        $this->get(route('disposal-facilities.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('facilities.total', 6)
                ->has('facilities.data', 6));

        $expiredSample = DisposalFacility::query()
            ->where('permit_number', 'SAMPLE-EMB-2026-005')
            ->firstOrFail();
        $this->get(route('disposal-facilities.show', $expiredSample))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('facility.permit_is_expired', true)
                ->where('facility.contact_number', '09451234567'));
    }

    public function test_waste_category_crud_and_normalized_code_uniqueness(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get(route('waste-categories.create'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('WasteCategories/Create'));

        $this->post(route('waste-categories.store'), [
            'code' => ' cat-001 ',
            'name' => 'Solvent Waste',
            'hazard_class' => 'Class 3',
            'fee_per_kg' => '2.50',
            'is_active' => true,
        ])->assertRedirect(route('waste-categories.index'));

        $category = WasteCategory::query()->firstOrFail();
        $this->assertSame('CAT-001', $category->code);

        $this->post(route('waste-categories.store'), [
            'code' => 'cat-001',
            'name' => 'Duplicate Category',
            'hazard_class' => 'Class 3',
            'fee_per_kg' => '1.00',
            'is_active' => true,
        ])->assertSessionHasErrors('code');

        $this->get(route('waste-categories.index', ['search' => 'CAT-001']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('WasteCategories/Index')
                ->where('filters.search', 'CAT-001')
                ->has('categories.data', 1));

        $this->get(route('waste-categories.show', $category))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('WasteCategories/Show')
                ->where('category.id', $category->id));

        $this->get(route('waste-categories.edit', $category))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('WasteCategories/Edit')
                ->where('category.id', $category->id));

        $this->put(route('waste-categories.update', $category), [
            'code' => 'cat-002',
            'name' => 'Updated Waste',
            'hazard_class' => 'Class 4',
            'fee_per_kg' => '3.25',
            'is_active' => false,
        ])->assertRedirect(route('waste-categories.index'));

        $this->assertDatabaseHas('waste_categories', [
            'id' => $category->id,
            'code' => 'CAT-002',
            'name' => 'Updated Waste',
            'fee_per_kg' => '3.25',
            'is_active' => false,
        ]);

        $this->delete(route('waste-categories.destroy', $category))
            ->assertRedirect(route('waste-categories.index'));
        $this->assertDatabaseMissing('waste_categories', ['id' => $category->id]);
    }

    public function test_disposal_manifest_crud_persists_relationships_and_calculated_fee(): void
    {
        $this->actingAs(User::factory()->create());

        $generator = Generator::query()->create([
            'company_name' => 'Generator Co',
            'permit_number' => 'GEN-001',
        ]);
        $category = WasteCategory::query()->create([
            'code' => 'CAT-001',
            'name' => 'Solvent Waste',
            'hazard_class' => 'Class 3',
            'fee_per_kg' => '2.50',
            'is_active' => true,
        ]);
        $transporter = Transporter::query()->create([
            'name' => 'Transport Co',
            'license_number' => 'TRANS-001',
            'hazard_class' => 'Class 3',
            'license_expires_at' => '2030-01-01',
            'is_active' => true,
        ]);
        $facility = DisposalFacility::query()->create([
            'name' => 'Disposal Co',
            'permit_number' => 'FAC-001',
            'is_active' => true,
        ]);
        DisposalFacility::query()->create([
            'name' => 'Inactive Disposal Co',
            'permit_number' => 'FAC-002',
            'is_active' => false,
        ]);

        $this->get(route('disposal-manifests.create'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DisposalManifests/Create')
                ->has('generators', 1)
                ->has('categories', 1)
                ->has('transporters', 1)
                ->has('facilities', 1));

        $this->post(route('disposal-manifests.store'), [
            'generator_id' => $generator->id,
            'waste_category_id' => $category->id,
            'transporter_id' => $transporter->id,
            'disposal_facility_id' => $facility->id,
            'container_type' => 'Drum',
            'weight_kg' => '10.250',
            'pickup_date' => '2026-11-20',
            'compliance_status' => 'pending',
        ])->assertRedirect(route('disposal-manifests.index'));

        $manifest = DisposalManifest::query()->firstOrFail();
        $this->assertSame(25.63, (float) $manifest->processing_fee);
        $this->assertDatabaseHas('disposal_manifests', [
            'id' => $manifest->id,
            'generator_id' => $generator->id,
            'waste_category_id' => $category->id,
            'transporter_id' => $transporter->id,
            'disposal_facility_id' => $facility->id,
        ]);

        $this->get(route('disposal-manifests.index', [
            'search' => 'Generator Co',
            'status' => 'pending',
        ]))->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DisposalManifests/Index')
                ->where('filters.status', 'pending')
                ->has('manifests.data', 1));

        $this->get(route('disposal-manifests.show', $manifest))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DisposalManifests/Show')
                ->where('manifest.id', $manifest->id)
                ->where('manifest.waste_category.id', $category->id));

        $this->get(route('disposal-facilities.show', $facility))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DisposalFacilities/Show')
                ->where('facility.disposal_manifests_count', 1)
                ->has('facility.disposal_manifests', 1));

        $this->get(route('disposal-manifests.edit', $manifest))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DisposalManifests/Edit')
                ->where('manifest.id', $manifest->id)
                ->has('categories', 1)
                ->has('facilities', 2));

        $this->put(route('disposal-manifests.update', $manifest), [
            'generator_id' => $generator->id,
            'waste_category_id' => $category->id,
            'transporter_id' => $transporter->id,
            'disposal_facility_id' => $facility->id,
            'container_type' => 'Updated Drum',
            'weight_kg' => '4.000',
            'pickup_date' => '2026-11-21',
            'compliance_status' => 'compliant',
        ])->assertRedirect(route('disposal-manifests.index'));

        $this->assertDatabaseHas('disposal_manifests', [
            'id' => $manifest->id,
            'container_type' => 'Updated Drum',
            'weight_kg' => '4.000',
            'processing_fee' => '10.00',
            'compliance_status' => 'compliant',
        ]);

        $this->delete(route('disposal-facilities.destroy', $facility))
            ->assertSessionHasErrors('facility');
        $this->delete(route('waste-categories.destroy', $category))
            ->assertSessionHasErrors('category');

        $this->delete(route('disposal-manifests.destroy', $manifest))
            ->assertRedirect(route('disposal-manifests.index'));
        $this->assertDatabaseMissing('disposal_manifests', ['id' => $manifest->id]);

        $this->delete(route('disposal-facilities.destroy', $facility))
            ->assertRedirect(route('disposal-facilities.index'));
        $this->delete(route('waste-categories.destroy', $category))
            ->assertRedirect(route('waste-categories.index'));
    }
}
