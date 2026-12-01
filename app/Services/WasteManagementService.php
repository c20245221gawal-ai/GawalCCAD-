<?php

namespace App\Services;

use App\Models\DisposalManifest;
use App\Models\DisposalFacility;
use App\Models\WasteCategory;
use App\Models\Transporter;
use Illuminate\Validation\ValidationException;

class WasteManagementService
{
    public function createDisposalFacility(array $data): DisposalFacility
    {
        return DisposalFacility::create(
            $this->normalizeFacilityData($data)
        );
    }

    public function updateDisposalFacility(
        DisposalFacility $facility,
        array $data
    ): DisposalFacility {
        $facility->update($this->normalizeFacilityData($data));

        return $facility;
    }

    public function deleteDisposalFacility(DisposalFacility $facility): void
    {
        if ($facility->disposalManifests()->exists()) {
            throw ValidationException::withMessages([
                'facility' => 'Cannot delete a facility with existing manifests.',
            ]);
        }

        $facility->delete();
    }

    private function normalizeFacilityData(array $data): array
    {
        $data['name'] = trim($data['name']);
        $data['permit_number'] = strtoupper(trim($data['permit_number']));

        foreach (['address', 'contact_person', 'contact_number'] as $field) {
            if (isset($data[$field])) {
                $data[$field] = trim($data[$field]);
            }
        }

        return $data;
    }

    public function createWasteCategory(array $data): WasteCategory
    {
        $data['code'] = strtoupper(trim($data['code']));
        $data['name'] = trim($data['name']);
        
        return WasteCategory::create($data);
    }

    public function updateWasteCategory(int|string $id, array $data): WasteCategory
    {
        $category = WasteCategory::findOrFail($id);

        if (isset($data['code'])) {
            $data['code'] = strtoupper(trim($data['code']));
        }

        if (isset($data['name'])) {
            $data['name'] = trim($data['name']);
        }

        $category->update($data);

        return $category;
    }

    public function createDisposalManifest(array $data): DisposalManifest
    {
        $this->verifyTransporter(
            $data['transporter_id'],
            $data['waste_category_id']
        );

        $data['processing_fee'] = $this->calculateProcessingFee(
            $data['waste_category_id'],
            $data['weight_kg']
        );

        return DisposalManifest::create($data);
    }

    public function updateDisposalManifest(
        int|string $id,
        array $data
    ): DisposalManifest {
        $manifest = DisposalManifest::findOrFail($id);

        $transporterId = $data['transporter_id']
            ?? $manifest->transporter_id;

        $categoryId = $data['waste_category_id']
            ?? $manifest->waste_category_id;

        $weight = $data['weight_kg']
            ?? $manifest->weight_kg;

        $this->verifyTransporter(
            $transporterId,
            $categoryId
        );

        $data['processing_fee'] = $this->calculateProcessingFee(
            $categoryId,
            $weight
        );

        $manifest->update($data);

        return $manifest;
    }

    private function verifyTransporter(
        int|string $transporterId,
        int|string $wasteCategoryId
    ): void {
        $transporter = Transporter::findOrFail($transporterId);

        $category = WasteCategory::findOrFail($wasteCategoryId);

        if (!$transporter->is_active) {
            throw ValidationException::withMessages([
                'transporter_id' => 'The selected transporter is inactive.',
            ]);
        }

        $authorizedClass = strtoupper(
            trim($transporter->hazard_class ?? '')
        );

        $requiredClass = strtoupper(
            trim($category->hazard_class ?? '')
        );

        if (
            empty($authorizedClass) ||
            empty($requiredClass) ||
            $authorizedClass !== $requiredClass
        ) {
            throw ValidationException::withMessages([
                'transporter_id' => 'This transporter is not authorized for the selected hazard class.',
            ]);
        }
    }

    private function calculateProcessingFee(
        int|string $wasteCategoryId,
        int|float|string $weightKg
    ): float {
        $category = WasteCategory::findOrFail($wasteCategoryId);

        return round(
            (float) $category->fee_per_kg * (float) $weightKg,
            2
        );
    }
}
