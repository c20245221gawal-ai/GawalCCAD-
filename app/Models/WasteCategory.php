<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WasteCategory extends Model
{
    protected $fillable = [
        'waste_code',
        'category_name',
        'hazard_class',
        'processing_fee_per_kg',
    ];

    protected function casts(): array
    {
        return [
            'processing_fee_per_kg' => 'decimal:2',
        ];
    }

    public function disposalManifests(): HasMany
    {
        return $this->hasMany(DisposalManifest::class);
    }
}
