<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Transporter extends Model
{
    protected $appends = [
        'name',
        'hazard_class',
    ];

    protected $fillable = [
        'name',
        'transporter_name',
        'license_number',
        'hazard_class',
        'authorized_hazard_class',
        'license_expires_at',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'license_expires_at' => 'date',
            'is_active' => 'boolean',
        ];
    }

    public function disposalManifests(): HasMany
    {
        return $this->hasMany(
            DisposalManifest::class,
            'transporter_id'
        );
    }

    public function getNameAttribute(?string $value = null): ?string
    {
        return $this->attributes['transporter_name'] ?? $value;
    }

    public function getHazardClassAttribute(?string $value = null): ?string
    {
        return $this->attributes['authorized_hazard_class'] ?? $value;
    }

    public function authorizedHazardClasses(): array
    {
        $authorization = $this->attributes['authorized_hazard_class']
            ?? $this->attributes['hazard_class']
            ?? '';

        if (is_string($authorization)) {
            $decoded = json_decode($authorization, true);
            $values = is_array($decoded)
                ? $decoded
                : preg_split('/(?:[,;|\/]+|\s+and\s+|\r?\n)+/i', $authorization);
        } elseif (is_array($authorization)) {
            $values = $authorization;
        } else {
            $values = [];
        }

        return array_values(array_unique(array_filter(array_map(
            fn ($value) => is_string($value)
                ? self::normalizeHazardClass($value)
                : '',
            $values
        ))));
    }

    public static function normalizeHazardClass(string $hazardClass): string
    {
        $hazardClass = strtoupper(trim($hazardClass, " \t\n\r\0\x0B\"'"));
        $hazardClass = preg_replace('/^(?:HAZARD\s+)?CLASS\s*[:#-]?\s*/', '', $hazardClass);
        $hazardClass = preg_replace('/\s+/', '', $hazardClass);

        return $hazardClass ?? '';
    }
}
