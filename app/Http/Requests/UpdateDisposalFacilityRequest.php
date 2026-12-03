<?php

namespace App\Http\Requests;

use App\Models\DisposalFacility;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDisposalFacilityRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $this->normalizeFacilityInput();
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        /** @var DisposalFacility $facility */
        $facility = $this->route('disposal_facility');

        return [
            'name' => ['required', 'string', 'max:255'],
            'permit_number' => [
                'required',
                'string',
                'max:100',
                Rule::unique('disposal_facilities', 'permit_number')
                    ->ignore($facility->getKey()),
            ],
            'facility_type' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:1000'],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'contact_number' => [
                'nullable',
                'string',
                'max:13',
                'regex:/^(?:09\d{9}|\+639\d{9})$/',
            ],
            'email' => ['nullable', 'email', 'max:255'],
            'permit_expiration_date' => ['nullable', 'date_format:Y-m-d'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    private function normalizeFacilityInput(): void
    {
        $name = $this->input('name');
        $permitNumber = $this->input('permit_number');

        $this->merge([
            'name' => is_string($name) ? trim($name) : $name,
            'permit_number' => is_string($permitNumber)
                ? strtoupper(trim($permitNumber))
                : $permitNumber,
        ]);

        foreach ([
            'facility_type',
            'address',
            'contact_person',
            'contact_number',
            'email',
            'permit_expiration_date',
        ] as $field) {
            $value = $this->input($field);
            if (is_string($value)) {
                $trimmed = trim($value);
                $this->merge([$field => $trimmed !== '' ? $trimmed : null]);
            }
        }
    }
}
