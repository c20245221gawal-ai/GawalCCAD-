<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
<<<<<<< HEAD
=======
use Illuminate\Validation\Rule;
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187

class StoreDisposalManifestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
<<<<<<< HEAD
            'manifest_number' => [
                'required',
                'string',
                'max:100',
                'unique:disposal_manifests,manifest_number',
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

=======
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
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
            'container_type' => [
                'required',
                'string',
                'max:100',
            ],
<<<<<<< HEAD

=======
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
            'weight_kg' => [
                'required',
                'numeric',
                'gt:0',
            ],
<<<<<<< HEAD

=======
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
            'pickup_date' => [
                'required',
                'date',
            ],
<<<<<<< HEAD

            'compliance_status' => [
                'required',
                'in:Pending,Compliant,Non-Compliant',
=======
            'compliance_status' => [
                'sometimes',
                Rule::in(['pending', 'compliant', 'non_compliant']),
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
            ],
        ];
    }

    public function messages(): array
    {
        return [
<<<<<<< HEAD
            'manifest_number.required' => 'Manifest number is required.',
            'manifest_number.unique' => 'Manifest number already exists.',
            'generator_id.exists' => 'Selected generator does not exist.',
            'waste_category_id.exists' => 'Selected waste category does not exist.',
            'transporter_id.exists' => 'Selected transporter does not exist.',
            'disposal_facility_id.exists' => 'Selected disposal facility does not exist.',
            'container_type.required' => 'Container type is required.',
            'weight_kg.gt' => 'Weight must be greater than zero.',
            'pickup_date.required' => 'Pickup date is required.',
            'compliance_status.in' => 'Invalid compliance status.',
        ];
    }
}
=======
            'generator_id.required' => 'Please select a generator.',
            'generator_id.exists' => 'The selected generator does not exist.',
            'waste_category_id.required' => 'Please select a waste category.',
            'waste_category_id.exists' => 'The selected waste category does not exist.',
            'transporter_id.required' => 'Please select a transporter.',
            'transporter_id.exists' => 'The selected transporter does not exist.',
            'disposal_facility_id.required' => 'Please select a disposal facility.',
            'disposal_facility_id.exists' => 'The selected disposal facility does not exist.',
            'container_type.required' => 'Container type is required.',
            'weight_kg.required' => 'Waste weight is required.',
            'weight_kg.gt' => 'Waste weight must be greater than zero.',
            'pickup_date.required' => 'Pickup date is required.',
            'compliance_status.in' => 'The selected compliance status is invalid.',
        ];
    }
}
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
