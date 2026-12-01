<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DisposalFacility extends Model
{
    protected $fillable = [
        'name',
        'permit_number',
        'address',
        'contact_person',
        'contact_number',
        'permit_expiration_date',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'permit_expiration_date' => 'date',
        ];
    }

    public function disposalManifests(): HasMany
    {
        return $this->hasMany(
            DisposalManifest::class,
            'disposal_facility_id'
        );
    }
}