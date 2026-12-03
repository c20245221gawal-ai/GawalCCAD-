<?php

namespace App\Services;

use App\Models\DisposalFacility;
use App\Models\DisposalManifest;
use App\Models\Transporter;
use App\Models\WasteCategory;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class WasteManagementService
{
    public function createDisposalFacility(array $data): DisposalFacility
    {
        return DB::transaction(fn () => DisposalFacility::create(
            $this->normalizeFacilityData($data)
        ));
    }

    public function updateDisposalFacility(
        DisposalFacility $facility,
        array $data
    ): DisposalFacility {
        return DB::transaction(function () use ($facility, $data) {
            $facility->update($this->normalizeFacilityData($data));

            return $facility->refresh();
        });
    }

    public function deleteDisposalFacility(DisposalFacility $facility): void
    {
        DB::transaction(function () use ($facility) {
            if ($facility->disposalManifests()->exists()) {
                throw ValidationException::withMessages([
                    'facility' => 'Cannot delete a facility with existing manifests.',
                ]);
            }

            $facility->delete();
        });
    }

    private function normalizeFacilityData(array $data): array
    {
        $data['name'] = trim($data['name']);
        $data['permit_number'] = strtoupper(trim($data['permit_number']));

        foreach ([
            'facility_type',
            'address',
            'contact_person',
            'contact_number',
            'email',
        ] as $field) {
            if (array_key_exists($field, $data)) {
                $value = is_string($data[$field]) ? trim($data[$field]) : $data[$field];
                $data[$field] = $value === '' ? null : $value;
            }
        }

        return $data;
    }

    public function createWasteCategory(array $data): WasteCategory
    {
        return DB::transaction(fn () => WasteCategory::create(
            $this->normalizeWasteCategoryData($data)
        ));
    }

    public function updateWasteCategory(int|string $id, array $data): WasteCategory
    {
        return DB::transaction(function () use ($id, $data) {
            $category = WasteCategory::findOrFail($id);
            $category->update($this->normalizeWasteCategoryData($data));

            return $category->refresh();
        });
    }

    public function deleteWasteCategory(WasteCategory $category): void
    {
        DB::transaction(function () use ($category) {
            if ($category->disposalManifests()->exists()) {
                throw ValidationException::withMessages([
                    'category' => 'Cannot delete a category with existing disposal manifests.',
                ]);
            }

            $category->delete();
        });
    }

    private function normalizeWasteCategoryData(array $data): array
    {
        if (isset($data['code'])) {
            $data['code'] = strtoupper(trim($data['code']));
        }

        if (isset($data['name'])) {
            $data['name'] = trim($data['name']);
        }

        if (isset($data['hazard_class'])) {
            $data['hazard_class'] = trim($data['hazard_class']);
        }

        if (array_key_exists('description', $data) && is_string($data['description'])) {
            $description = trim($data['description']);
            $data['description'] = $description === '' ? null : $description;
        }

        return $data;
    }

    public function createDisposalManifest(array $data): DisposalManifest
    {
        return DB::transaction(function () use ($data) {
            $this->verifyWasteCategory($data['waste_category_id']);
            $this->verifyTransporter(
                $data['transporter_id'],
                $data['waste_category_id']
            );
            $this->verifyDisposalFacility($data['disposal_facility_id']);

            $category = WasteCategory::findOrFail($data['waste_category_id']);
            $data['manifest_number'] = 'MAN-'.Str::upper((string) Str::ulid());
            $data['processing_fee_per_kg'] = $category->fee_per_kg;
            $data['processing_fee'] = $this->calculateProcessingFee(
                $category->fee_per_kg,
                $data['weight_kg']
            );

            return DisposalManifest::create($data);
        });
    }

    public function updateDisposalManifest(
        int|string $id,
        array $data
    ): DisposalManifest {
        return DB::transaction(function () use ($id, $data) {
            $manifest = DisposalManifest::findOrFail($id);
            $transporterId = $data['transporter_id'] ?? $manifest->transporter_id;
            $categoryId = $data['waste_category_id'] ?? $manifest->waste_category_id;
            $weight = $data['weight_kg'] ?? $manifest->weight_kg;

            $this->verifyTransporter($transporterId, $categoryId);

            $categoryChanged = (int) $categoryId !== (int) $manifest->waste_category_id;
            $weightChanged = number_format((float) $weight, 3, '.', '')
                !== number_format((float) $manifest->weight_kg, 3, '.', '');

            if ($categoryChanged || $weightChanged) {
                if ($categoryChanged) {
                    $this->verifyWasteCategory($categoryId);
                }

                $category = WasteCategory::findOrFail($categoryId);
                $rate = $categoryChanged
                    ? (float) $category->fee_per_kg
                    : $this->manifestRate($manifest, $category);

                $data['processing_fee_per_kg'] = $rate;
                $data['processing_fee'] = $this->calculateProcessingFee($rate, $weight);
            }

            $this->verifyDisposalFacility($data['disposal_facility_id']);
            $manifest->update($data);

            return $manifest->refresh();
        });
    }

    public function deleteDisposalManifest(DisposalManifest $manifest): void
    {
        DB::transaction(fn () => $manifest->delete());
    }

    private function verifyWasteCategory(int|string $wasteCategoryId): void
    {
        $category = WasteCategory::findOrFail($wasteCategoryId);

        if (! $category->is_active) {
            throw ValidationException::withMessages([
                'waste_category_id' => 'The selected waste category is inactive.',
            ]);
        }
    }

    private function verifyTransporter(
        int|string $transporterId,
        int|string $wasteCategoryId
    ): void {
        $transporter = Transporter::findOrFail($transporterId);

        $category = WasteCategory::findOrFail($wasteCategoryId);

        if (! $transporter->is_active) {
            throw ValidationException::withMessages([
                'transporter_id' => 'The selected transporter is inactive.',
            ]);
        }

        $requiredClass = Transporter::normalizeHazardClass(
            (string) ($category->hazard_class ?? '')
        );

        if (
            $requiredClass === ''
            || ! in_array($requiredClass, $transporter->authorizedHazardClasses(), true)
        ) {
            throw ValidationException::withMessages([
                'transporter_id' => 'This transporter is not authorized for the selected hazard class. Choose an active transporter with matching authorization.',
            ]);
        }
    }

    private function verifyDisposalFacility(int|string $facilityId): void
    {
        $facility = DisposalFacility::findOrFail($facilityId);

        if (! $facility->is_active) {
            throw ValidationException::withMessages([
                'disposal_facility_id' => 'The selected disposal facility is inactive. Choose an active facility.',
            ]);
        }

        if ($facility->permit_is_expired) {
            throw ValidationException::withMessages([
                'disposal_facility_id' => 'The selected disposal facility has an expired permit. Choose a facility with a valid permit.',
            ]);
        }
    }

    private function calculateProcessingFee(
        int|float|string $ratePerKg,
        int|float|string $weightKg
    ): float {
        return round(
            (float) $ratePerKg * (float) $weightKg,
            2
        );
    }

    private function manifestRate(
        DisposalManifest $manifest,
        WasteCategory $category
    ): float {
        if ($manifest->processing_fee_per_kg !== null) {
            return (float) $manifest->processing_fee_per_kg;
        }

        if ((float) $manifest->weight_kg > 0) {
            return round(
                (float) $manifest->processing_fee / (float) $manifest->weight_kg,
                2
            );
        }

        return (float) $category->fee_per_kg;
    }
}
