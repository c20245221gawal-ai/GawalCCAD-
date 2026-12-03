<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreDisposalManifestRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $status = $this->input('compliance_status');
        $remarks = $this->input('remarks');

        $this->merge([
            'compliance_status' => is_string($status)
                ? strtolower(trim($status))
                : $status,
            'remarks' => is_string($remarks) && trim($remarks) !== ''
                ? trim($remarks)
                : null,
        ]);
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'generator_id' => [
                'required',
                'integer',
                'exists:generators,id',
            ],
            'waste_category_id' => [
                'required',
                'integer',
                'exists:waste_categories,id',
            ],
            'transporter_id' => [
                'required',
                'integer',
                'exists:transporters,id',
            ],
            'disposal_facility_id' => [
                'required',
                'integer',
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
                'decimal:0,3',
                'gt:0',
            ],
            'pickup_date' => [
                'required',
                'date_format:Y-m-d',
            ],
            'compliance_status' => [
                'required',
                'in:pending,compliant,non-compliant',
            ],
            'remarks' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'generator_id.exists' => 'Selected generator does not exist.',
            'waste_category_id.exists' => 'Selected waste category does not exist.',
            'transporter_id.exists' => 'Selected transporter does not exist.',
            'disposal_facility_id.exists' => 'Selected disposal facility does not exist.',
            'container_type.required' => 'Container type is required.',
            'weight_kg.decimal' => 'Weight can have no more than three decimal places.',
            'weight_kg.gt' => 'Weight must be greater than zero.',
            'pickup_date.required' => 'Pickup date is required.',
            'compliance_status.in' => 'Invalid compliance status.',
            'remarks.max' => 'Remarks cannot exceed 2000 characters.',
        ];
    }
}
