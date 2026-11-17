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
        ];
    }

    public function messages(): array
    {
        return [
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
