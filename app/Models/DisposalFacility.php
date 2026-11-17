<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DisposalFacility extends Model
{
    protected $fillable = [
        'name',
        'permit_number',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function disposalManifests(): HasMany
    {
<<<<<<< HEAD
        return $this->hasMany(DisposalManifest::class);
=======
        return $this->hasMany(DisposalManifest::class, 'disposal_facility_id');
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
    }
}
