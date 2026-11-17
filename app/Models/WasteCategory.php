<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WasteCategory extends Model
{
    protected $fillable = [
<<<<<<< HEAD
        'waste_code',
        'category_name',
        'hazard_class',
        'processing_fee_per_kg',
=======
        'code',
        'name',
        'hazard_class',
        'fee_per_kg',
        'is_active',
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
    ];

    protected function casts(): array
    {
        return [
<<<<<<< HEAD
            'processing_fee_per_kg' => 'decimal:2',
=======
            'fee_per_kg' => 'decimal:2',
            'is_active' => 'boolean',
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
        ];
    }

    public function disposalManifests(): HasMany
    {
        return $this->hasMany(DisposalManifest::class);
    }
<<<<<<< HEAD
}
=======
}
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
