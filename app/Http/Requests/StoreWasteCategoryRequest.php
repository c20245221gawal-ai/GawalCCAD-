<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreWasteCategoryRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge([
            'code' => strtoupper(trim((string) $this->input('code'))),
            'name' => trim((string) $this->input('name')),
            'description' => $this->normalizeOptional('description'),
            'hazard_class' => trim((string) $this->input('hazard_class')),
        ]);
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'code' => [
                'required',
                'string',
                'max:30',
                'unique:waste_categories,code',
                'regex:/^[A-Za-z0-9-]+$/',
            ],
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'description' => ['nullable', 'string', 'max:2000'],
            'hazard_class' => [
                'required',
                'string',
                'max:50',
            ],
            'fee_per_kg' => [
                'required',
                'numeric',
                'decimal:0,2',
                'min:0',
            ],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'code.required' => 'Category code is required.',
            'code.unique' => 'Category code already exists.',
            'code.regex' => 'Category code contains invalid characters.',
            'name.required' => 'Category name is required.',
            'hazard_class.required' => 'Hazard class is required.',
            'fee_per_kg.required' => 'Processing fee is required.',
            'fee_per_kg.numeric' => 'Processing fee must be a number.',
            'fee_per_kg.decimal' => 'Processing fee can have no more than two decimal places.',
            'fee_per_kg.min' => 'Processing fee cannot be negative.',
        ];
    }

    private function normalizeOptional(string $field): ?string
    {
        $value = $this->input($field);
        if (! is_string($value)) {
            return null;
        }

        $value = trim($value);

        return $value === '' ? null : $value;
    }
}
