<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DisposalFacility extends Model
{
    protected $appends = [
        'permit_status',
        'permit_is_expired',
    ];

    protected $fillable = [
        'name',
        'permit_number',
        'facility_type',
        'address',
        'contact_person',
        'contact_number',
        'email',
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

    public function getPermitStatusAttribute(): string
    {
        if ($this->permit_expiration_date === null) {
            return 'no_expiration';
        }

        if ($this->permit_expiration_date->lt(today())) {
            return 'expired';
        }

        if ($this->permit_expiration_date->lte(today()->addDays(30))) {
            return 'expiring_soon';
        }

        return 'valid';
    }

    public function getPermitIsExpiredAttribute(): bool
    {
        return $this->permit_status === 'expired';
    }
}
