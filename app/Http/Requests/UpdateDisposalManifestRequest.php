<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDisposalManifestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $manifestId = $this->route('disposal_manifest')
            ?? $this->route('id');

        return [
            'manifest_number' => [
                'required',
                'string',
                'max:100',
                Rule::unique('disposal_manifests', 'manifest_number')
                    ->ignore($manifestId),
            ],

            'generator_id' => [
                'required',
                'exists:generators,id',
            ],

            'waste_category_id' => [
                'required',
                'exists:waste_categories,id',
            ],

            'transporter_id' => [
                'required',
                'exists:transporters,id',
            ],

            'disposal_facility_id' => [
                'required',
                'exists:disposal_facilities,id',
            ],

            'container_type' => [
                'required',
                'string',
                'max:100',
            ],

            'weight_kg' => [
                'required',
                'numeric',
                'gt:0',
            ],

            'pickup_date' => [
                'required',
                'date',
            ],

            'compliance_status' => [
                'required',
                'in:Pending,Compliant,Non-Compliant',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'manifest_number.required' => 'Manifest number is required.',
            'manifest_number.unique' => 'Manifest number already exists.',
            'generator_id.exists' => 'Invalid generator.',
            'waste_category_id.exists' => 'Invalid waste category.',
            'transporter_id.exists' => 'Invalid transporter.',
            'disposal_facility_id.exists' => 'Invalid disposal facility.',
            'weight_kg.gt' => 'Weight must be greater than zero.',
            'pickup_date.required' => 'Pickup date is required.',
            'compliance_status.in' => 'Invalid compliance status.',
        ];
    }
}
