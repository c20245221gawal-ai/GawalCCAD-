<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Transporter extends Model
{
    protected $fillable = [
<<<<<<< HEAD
        'transporter_name',
        'license_number',
        'authorized_hazard_class',
=======
        'name',
        'license_number',
        'hazard_class',
        'license_expires_at',
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
        'is_active',
    ];

    protected function casts(): array
    {
        return [
<<<<<<< HEAD
=======
            'license_expires_at' => 'date',
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
            'is_active' => 'boolean',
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
