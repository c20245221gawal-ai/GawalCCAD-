<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DisposalManifest extends Model
{
    protected $fillable = [
        'manifest_number',
        'generator_id',
        'waste_category_id',
        'transporter_id',
        'disposal_facility_id',
        'container_type',
        'weight_kg',
        'pickup_date',
        'processing_fee',
        'processing_fee_per_kg',
        'compliance_status',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'weight_kg' => 'decimal:3',
            'processing_fee' => 'decimal:2',
            'processing_fee_per_kg' => 'decimal:2',
            'pickup_date' => 'date',
        ];
    }

    public function generator(): BelongsTo
    {
        return $this->belongsTo(Generator::class);
    }

    public function wasteCategory(): BelongsTo
    {
        return $this->belongsTo(WasteCategory::class);
    }

    public function transporter(): BelongsTo
    {
        return $this->belongsTo(Transporter::class);
    }

    public function disposalFacility(): BelongsTo
    {
        return $this->belongsTo(DisposalFacility::class);
    }
}
