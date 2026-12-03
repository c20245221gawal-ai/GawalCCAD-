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
            'facility_type' => 'Treatment facility',
            'address' => '42 Harbor Road',
            'contact_person' => 'Jordan Lee',
            'contact_number' => '09171234567',
            'email' => 'north@example.com',
            'permit_expiration_date' => '2027-12-31',
            'is_active' => true,
        ])->assertRedirect(route('disposal-facilities.index'));

        $facility = DisposalFacility::query()->firstOrFail();
        $this->assertSame('PERMIT-001', $facility->permit_number);
        $this->assertSame('Treatment facility', $facility->facility_type);
        $this->assertSame('42 Harbor Road', $facility->address);
        $this->assertSame('09171234567', $facility->contact_number);
        $this->assertSame('north@example.com', $facility->email);
        $this->assertSame('2027-12-31', $facility->permit_expiration_date->format('Y-m-d'));
        $this->assertTrue($facility->is_active);

        $this->post(route('disposal-facilities.store'), [
            'name' => 'Facility Without Expiry',
            'permit_number' => 'PERMIT-NO-EXPIRY',
            'facility_type' => '',
            'address' => '',
            'contact_person' => '',
            'contact_number' => '',
            'email' => '',
            'permit_expiration_date' => '',
            'is_active' => true,
        ])->assertRedirect(route('disposal-facilities.index'));
        $facilityWithoutOptionalDetails = DisposalFacility::query()
            ->where('permit_number', 'PERMIT-NO-EXPIRY')
            ->firstOrFail();
        $this->assertNull($facilityWithoutOptionalDetails->address);
        $this->assertNull($facilityWithoutOptionalDetails->facility_type);
        $this->assertNull($facilityWithoutOptionalDetails->contact_person);
        $this->assertNull($facilityWithoutOptionalDetails->contact_number);
        $this->assertNull($facilityWithoutOptionalDetails->email);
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

        $this->post(route('disposal-facilities.store'), [
            'name' => 'Invalid Email Facility',
            'permit_number' => 'PERMIT-EMAIL',
            'email' => 'not-an-email',
            'is_active' => true,
        ])->assertSessionHasErrors('email');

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
            'facility_type' => 'Recycling facility',
            'address' => '44 Harbor Road',
            'contact_person' => 'Morgan Chen',
            'contact_number' => '09171234568',
            'email' => 'updated@example.com',
            'permit_expiration_date' => '',
            'is_active' => false,
        ])->assertRedirect(route('disposal-facilities.index'));

        $this->assertDatabaseHas('disposal_facilities', [
            'id' => $facility->id,
            'name' => 'Updated Facility',
            'permit_number' => 'PERMIT-002',
            'facility_type' => 'Recycling facility',
            'address' => '44 Harbor Road',
            'contact_person' => 'Morgan Chen',
            'contact_number' => '09171234568',
            'email' => 'updated@example.com',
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

    public function test_permit_statuses_and_expired_permit_filter_are_separate_from_facility_status(): void
    {
        $this->actingAs(User::factory()->create());

        $facilities = [
            'expired' => today()->subDay(),
            'expiring_soon' => today()->addDays(30),
            'valid' => today()->addDays(31),
            'no_expiration' => null,
        ];

        foreach ($facilities as $status => $expirationDate) {
            DisposalFacility::query()->create([
                'name' => ucfirst(str_replace('_', ' ', $status)),
                'permit_number' => 'PERMIT-'.strtoupper($status),
                'permit_expiration_date' => $expirationDate,
                'is_active' => true,
            ]);
        }

        foreach ($facilities as $status => $expirationDate) {
            $facility = DisposalFacility::query()
                ->where('permit_number', 'PERMIT-'.strtoupper($status))
                ->firstOrFail();

            $this->assertSame($status, $facility->permit_status);
        }

        $expired = DisposalFacility::query()
            ->where('permit_number', 'PERMIT-EXPIRED')
            ->firstOrFail();
        $this->assertTrue($expired->is_active);
        $this->assertTrue($expired->permit_is_expired);

        $this->get(route('disposal-facilities.index', ['permit_status' => 'expired']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('filters.permit_status', 'expired')
                ->where('facilities.total', 1)
                ->where('facilities.data.0.permit_status', 'expired'));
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
            'description' => '  Industrial solvent waste  ',
            'hazard_class' => 'Class 3',
            'fee_per_kg' => '2.50',
            'is_active' => true,
        ])->assertRedirect(route('waste-categories.index'));

        $category = WasteCategory::query()->firstOrFail();
        $this->assertSame('CAT-001', $category->code);
        $this->assertSame('Industrial solvent waste', $category->description);
        $this->assertSame('2.50', $category->fee_per_kg);

        $this->post(route('waste-categories.store'), [
            'code' => ' hw-002 ',
            'name' => 'Custom Class Waste',
            'hazard_class' => '  Special Class X  ',
            'fee_per_kg' => '0',
        ])->assertRedirect(route('waste-categories.index'));

        $customCategory = WasteCategory::query()
            ->where('code', 'HW-002')
            ->firstOrFail();
        $this->assertSame('Special Class X', $customCategory->hazard_class);
        $this->assertTrue($customCategory->is_active);

        $this->post(route('waste-categories.store'), [
            'code' => 'cat-001',
            'name' => 'Duplicate Category',
            'hazard_class' => 'Class 3',
            'fee_per_kg' => '1.00',
            'is_active' => true,
        ])->assertSessionHasErrors('code');

        $this->post(route('waste-categories.store'), [
            'code' => '',
            'name' => '',
            'hazard_class' => '',
            'fee_per_kg' => '',
        ])->assertSessionHasErrors(['code', 'name', 'hazard_class', 'fee_per_kg']);

        $this->post(route('waste-categories.store'), [
            'code' => 'NEGATIVE',
            'name' => 'Negative Fee',
            'hazard_class' => 'Class 3',
            'fee_per_kg' => '-0.01',
        ])->assertSessionHasErrors('fee_per_kg');

        $this->post(route('waste-categories.store'), [
            'code' => 'TOO-PRECISE',
            'name' => 'Too Precise Fee',
            'hazard_class' => 'Class 3',
            'fee_per_kg' => '1.234',
        ])->assertSessionHasErrors('fee_per_kg');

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
            'description' => 'Updated category description',
            'hazard_class' => 'Class 4',
            'fee_per_kg' => '3.25',
            'is_active' => false,
        ])->assertRedirect(route('waste-categories.index'));

        $this->assertDatabaseHas('waste_categories', [
            'id' => $category->id,
            'code' => 'CAT-002',
            'name' => 'Updated Waste',
            'description' => 'Updated category description',
            'fee_per_kg' => '3.25',
            'is_active' => false,
        ]);

        $this->delete(route('waste-categories.destroy', $category))
            ->assertRedirect(route('waste-categories.index'));
        $this->assertDatabaseMissing('waste_categories', ['id' => $category->id]);
    }

    public function test_waste_category_search_filters_sorting_and_pagination(): void
    {
        $this->actingAs(User::factory()->create());

        foreach (range(1, 12) as $number) {
            WasteCategory::query()->create([
                'code' => sprintf('CAT-%03d', $number),
                'name' => "Category {$number}",
                'description' => "Description {$number}",
                'hazard_class' => $number % 2 === 0 ? 'Class 2' : 'Class 3',
                'fee_per_kg' => number_format($number, 2, '.', ''),
                'is_active' => $number % 2 === 0,
            ]);
        }

        $this->get(route('waste-categories.index', [
            'search' => 'CAT-001',
            'hazard_class' => 'Class 3',
            'status' => 'inactive',
        ]))->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('filters.search', 'CAT-001')
                ->where('filters.hazard_class', 'Class 3')
                ->where('filters.status', 'inactive')
                ->where('categories.total', 1));

        $this->get(route('waste-categories.index', [
            'sort' => 'fee_per_kg',
            'direction' => 'desc',
        ]))->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('filters.sort', 'fee_per_kg')
                ->where('filters.direction', 'desc')
                ->where('categories.data.0.code', 'CAT-012')
                ->has('categories.data', 10));

        $this->get(route('waste-categories.index', ['page' => 2]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('categories.total', 12)
                ->has('categories.data', 2));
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
            'hazard_class' => ' class 3 | CLASS 4 ',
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
                ->where('transporters.0.transporter_name', 'Transport Co')
                ->where('transporters.0.license_number', 'TRANS-001')
                ->where('transporters.0.authorized_hazard_class', ' class 3 | CLASS 4 ')
                ->has('facilities', 1));

        $manifestPayload = [
            'generator_id' => $generator->id,
            'waste_category_id' => $category->id,
            'transporter_id' => $transporter->id,
            'disposal_facility_id' => $facility->id,
            'container_type' => 'Drum',
            'weight_kg' => '10.250',
            'pickup_date' => '2026-11-20',
            'compliance_status' => 'pending',
            'remarks' => '  Inspected on pickup  ',
        ];

        $unauthorizedTransporter = Transporter::query()->create([
            'name' => 'Unauthorized Transport Co',
            'license_number' => 'TRANS-002',
            'hazard_class' => 'Class 2',
            'license_expires_at' => '2030-01-01',
            'is_active' => true,
        ]);
        $inactiveTransporter = Transporter::query()->create([
            'name' => 'Inactive Transport Co',
            'license_number' => 'TRANS-003',
            'hazard_class' => 'Class 3',
            'license_expires_at' => '2030-01-01',
            'is_active' => false,
        ]);
        $expiredFacility = DisposalFacility::query()->create([
            'name' => 'Expired Permit Facility',
            'permit_number' => 'FAC-EXPIRED',
            'permit_expiration_date' => today()->subDay(),
            'is_active' => true,
        ]);
        $inactiveFacility = DisposalFacility::query()->create([
            'name' => 'Inactive Facility',
            'permit_number' => 'FAC-INACTIVE',
            'is_active' => false,
        ]);
        $this->post(route('disposal-manifests.store'), [
            ...$manifestPayload,
            'transporter_id' => $unauthorizedTransporter->id,
        ])->assertSessionHasErrors('transporter_id');
        $this->post(route('disposal-manifests.store'), [
            ...$manifestPayload,
            'transporter_id' => $inactiveTransporter->id,
        ])->assertSessionHasErrors('transporter_id');
        $this->post(route('disposal-manifests.store'), [
            ...$manifestPayload,
            'disposal_facility_id' => $expiredFacility->id,
        ])->assertSessionHasErrors('disposal_facility_id');
        $this->post(route('disposal-manifests.store'), [
            ...$manifestPayload,
            'disposal_facility_id' => $inactiveFacility->id,
        ])->assertSessionHasErrors('disposal_facility_id');
        $this->post(route('disposal-manifests.store'), [
            ...$manifestPayload,
            'weight_kg' => '0',
        ])->assertSessionHasErrors('weight_kg');
        $this->get(route('disposal-manifests.create'))
            ->assertInertia(fn ($page) => $page
                ->where('facilities.0.id', $facility->id)
                ->has('facilities', 1));

        $this->post(route('disposal-manifests.store'), $manifestPayload)
            ->assertRedirect(route('disposal-manifests.index'));

        $manifest = DisposalManifest::query()->firstOrFail();
        $this->assertStringStartsWith('MAN-', $manifest->manifest_number);
        $this->assertSame('Inspected on pickup', $manifest->remarks);
        $this->assertSame(25.63, (float) $manifest->processing_fee);
        $this->assertSame('2.50', $manifest->processing_fee_per_kg);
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
            'transporter_id' => $transporter->id,
            'disposal_facility_id' => $facility->id,
            'pickup_date' => '2026-11-20',
        ]))->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DisposalManifests/Index')
                ->where('filters.status', 'pending')
                ->where('filters.transporter_id', $transporter->id)
                ->where('filters.disposal_facility_id', $facility->id)
                ->where('filters.pickup_date', '2026-11-20')
                ->has('manifests.data', 1));

        $this->get(route('disposal-manifests.index', ['search' => $manifest->manifest_number]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('manifests.data.0.manifest_number', $manifest->manifest_number));

        $this->get(route('disposal-manifests.show', $manifest))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DisposalManifests/Show')
                ->where('manifest.id', $manifest->id)
                ->where('manifest.manifest_number', $manifest->manifest_number)
                ->where('manifest.remarks', 'Inspected on pickup')
                ->where('manifest.waste_category.id', $category->id));

        $this->get(route('disposal-facilities.show', $facility))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DisposalFacilities/Show')
                ->where('facility.disposal_manifests_count', 1)
                ->has('facility.disposal_manifests', 1));

        $category->update(['fee_per_kg' => '7.00']);
        $this->put(route('disposal-manifests.update', $manifest), [
            'generator_id' => $generator->id,
            'waste_category_id' => $category->id,
            'transporter_id' => $transporter->id,
            'disposal_facility_id' => $facility->id,
            'container_type' => $manifest->container_type,
            'weight_kg' => '10.250',
            'pickup_date' => '2026-11-20',
            'compliance_status' => 'Pending',
            'remarks' => '',
        ])->assertRedirect(route('disposal-manifests.index'));
        $this->assertDatabaseHas('disposal_manifests', [
            'id' => $manifest->id,
            'processing_fee' => '25.63',
            'processing_fee_per_kg' => '2.50',
        ]);

        $this->get(route('disposal-manifests.edit', $manifest))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DisposalManifests/Edit')
                ->where('manifest.id', $manifest->id)
                ->has('categories', 1)
                ->has('facilities', 1));

        $this->put(route('disposal-manifests.update', $manifest), [
            'generator_id' => $generator->id,
            'waste_category_id' => $category->id,
            'transporter_id' => $transporter->id,
            'disposal_facility_id' => $facility->id,
            'container_type' => 'Updated Drum',
            'weight_kg' => '4.000',
            'pickup_date' => '2026-11-21',
            'compliance_status' => 'Compliant',
            'remarks' => '  Processed safely  ',
        ])->assertRedirect(route('disposal-manifests.index'));

        $this->assertDatabaseHas('disposal_manifests', [
            'id' => $manifest->id,
            'container_type' => 'Updated Drum',
            'weight_kg' => '4.000',
            'processing_fee' => '10.00',
            'processing_fee_per_kg' => '2.50',
            'compliance_status' => 'compliant',
            'remarks' => 'Processed safely',
        ]);

        $this->put(route('disposal-manifests.update', $manifest), [
            'generator_id' => $generator->id,
            'waste_category_id' => $category->id,
            'transporter_id' => $transporter->id,
            'disposal_facility_id' => $facility->id,
            'container_type' => 'Updated Drum',
            'weight_kg' => '4.000',
            'pickup_date' => '2026-11-21',
            'compliance_status' => 'non-compliant',
            'remarks' => 'Review required',
        ])->assertRedirect(route('disposal-manifests.index'));
        $this->assertDatabaseHas('disposal_manifests', [
            'id' => $manifest->id,
            'compliance_status' => 'non-compliant',
            'remarks' => 'Review required',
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

    public function test_disposal_manifest_search_and_pagination(): void
    {
        $this->actingAs(User::factory()->create());

        $generator = Generator::query()->create([
            'company_name' => 'Paginated Generator',
            'permit_number' => 'GEN-PAGE',
        ]);
        $category = WasteCategory::query()->create([
            'code' => 'PAGE-001',
            'name' => 'Paginated Category',
            'hazard_class' => 'Class 3',
            'fee_per_kg' => '5.00',
            'is_active' => true,
        ]);
        $transporter = Transporter::query()->create([
            'name' => 'Paginated Transporter',
            'license_number' => 'TRANS-PAGE',
            'hazard_class' => 'Class 3',
            'license_expires_at' => '2030-01-01',
            'is_active' => true,
        ]);
        $facility = DisposalFacility::query()->create([
            'name' => 'Paginated Facility',
            'permit_number' => 'FAC-PAGE',
            'is_active' => true,
        ]);

        foreach (range(1, 11) as $number) {
            DisposalManifest::query()->create([
                'manifest_number' => 'MAN-PAGE-'.str_pad((string) $number, 3, '0', STR_PAD_LEFT),
                'generator_id' => $generator->id,
                'waste_category_id' => $category->id,
                'transporter_id' => $transporter->id,
                'disposal_facility_id' => $facility->id,
                'container_type' => 'Drum',
                'weight_kg' => '1.000',
                'pickup_date' => '2026-11-20',
                'processing_fee' => '5.00',
                'processing_fee_per_kg' => '5.00',
                'compliance_status' => 'Pending',
            ]);
        }

        $this->get(route('disposal-manifests.index', ['search' => 'Paginated Category']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('manifests.total', 11)
                ->has('manifests.data', 10));

        $this->get(route('disposal-manifests.index', ['page' => 2]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('manifests.total', 11)
                ->has('manifests.data', 1));
    }
}
