<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
<<<<<<< HEAD
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DisposalManifest extends Model
{
    protected $fillable = [
        'manifest_number',
=======

class DisposalManifest extends Model
{
    protected $table = 'disposal_manifests';

    protected $fillable = [
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
        'generator_id',
        'waste_category_id',
        'transporter_id',
        'disposal_facility_id',
        'container_type',
        'weight_kg',
        'pickup_date',
        'processing_fee',
        'compliance_status',
    ];

<<<<<<< HEAD
    protected function casts(): array
    {
        return [
            'weight_kg' => 'decimal:2',
            'processing_fee' => 'decimal:2',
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
=======
    protected $casts = [
        'weight_kg' => 'decimal:3',
        'pickup_date' => 'date',
        'processing_fee' => 'decimal:2',
    ];
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
}
