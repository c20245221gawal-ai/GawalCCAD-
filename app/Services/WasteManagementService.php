<?php

namespace App\Services;

use App\Models\DisposalManifest;
use App\Models\WasteCategory;
use App\Models\Transporter;
use Illuminate\Validation\ValidationException;

class WasteManagementService
{
    public function createWasteCategory(array $data): WasteCategory
    {
        $data['waste_code'] = strtoupper(trim($data['waste_code']));
        
        return WasteCategory::create($data);
    }

    public function updateWasteCategory(int|string $id, array $data): WasteCategory
    {
        $category = WasteCategory::findOrFail($id);

        if (isset($data['waste_code'])) {
            $data['waste_code'] = strtoupper(trim($data['waste_code']));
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
            trim($transporter->authorized_hazard_class ?? '')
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
            (float) $category->processing_fee_per_kg * (float) $weightKg,
            2
        );
    }
}
