<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
<<<<<<< HEAD
=======
use Illuminate\Validation\Rule;
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187

class StoreWasteCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

<<<<<<< HEAD
    public function rules(): array
    {
        return [
            'waste_code' => [
                'required',
                'string',
                'max:50',
                'unique:waste_categories,waste_code',
                'regex:/^[A-Za-z0-9-]+$/',
            ],

            'category_name' => [
                'required',
                'string',
                'max:255',
            ],

            'hazard_class' => [
                'required',
                'string',
                'max:100',
            ],

            'processing_fee_per_kg' => [
                'required',
                'numeric',
                'min:0',
            ],
=======
    protected function prepareForValidation(): void
    {
        $this->merge([
            'code' => strtoupper(trim((string) $this->input('code'))),
        ]);
    }

    public function rules(): array
    {
        return [
            'code' => [
                'required',
                'string',
                'max:50',
                'regex:/^[A-Z0-9_-]+$/',
                'unique:waste_categories,code',
            ],
            'name' => ['required', 'string', 'max:255'],
            'hazard_class' => ['required', 'string', 'max:100'],
            'fee_per_kg' => ['required', 'numeric', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
        ];
    }

    public function messages(): array
    {
        return [
<<<<<<< HEAD
            'waste_code.required' => 'Waste code is required.',
            'waste_code.unique' => 'Waste code already exists.',
            'waste_code.regex' => 'Waste code contains invalid characters.',
            'category_name.required' => 'Category name is required.',
            'hazard_class.required' => 'Hazard class is required.',
            'processing_fee_per_kg.required' => 'Processing fee is required.',
            'processing_fee_per_kg.min' => 'Processing fee cannot be negative.',
        ];
    }
}
=======
            'code.required' => 'Waste code is required.',
            'code.regex' => 'Waste code may contain only letters, numbers, underscores, and hyphens.',
            'code.unique' => 'This waste code already exists.',
            'name.required' => 'Waste category name is required.',
            'hazard_class.required' => 'Hazard class is required.',
            'fee_per_kg.required' => 'Fee per kilogram is required.',
            'fee_per_kg.min' => 'Fee per kilogram cannot be negative.',
        ];
    }
}
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
