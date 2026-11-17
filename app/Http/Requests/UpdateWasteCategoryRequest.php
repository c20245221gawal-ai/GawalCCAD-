<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateWasteCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

<<<<<<< HEAD
    public function rules(): array
    {
        $categoryId = $this->route('waste_category')
            ?? $this->route('id');

        return [
            'waste_code' => [
                'required',
                'string',
                'max:50',
                'regex:/^[A-Za-z0-9-]+$/',
                Rule::unique('waste_categories', 'waste_code')
                    ->ignore($categoryId),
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
        $category = $this->route('waste_category');
        $categoryId = is_object($category) ? $category->id : $category;

        return [
            'code' => [
                'required',
                'string',
                'max:50',
                'regex:/^[A-Z0-9_-]+$/',
                Rule::unique('waste_categories', 'code')->ignore($categoryId),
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
            'waste_code.regex' => 'Invalid waste code format.',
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
            'name.required' => 'Waste category name is required.',
            'hazard_class.required' => 'Hazard class is required.',
            'fee_per_kg.required' => 'Fee per kilogram is required.',
            'fee_per_kg.min' => 'Fee per kilogram cannot be negative.',
        ];
    }
}
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
