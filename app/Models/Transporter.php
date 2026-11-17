<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Transporter extends Model
{
    protected $fillable = [
        'transporter_name',
        'license_number',
        'authorized_hazard_class',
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
        return $this->hasMany(DisposalManifest::class);
    }
}
