<?php

namespace App\Http\Requests\Admin;

use App\Models\DiningTable;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTableRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'table_number' => strtoupper(trim((string) $this->input('table_number'))),
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $tableId = $this->route('table')?->id ?? $this->route('dining_table')?->id;

        return [
            'table_number' => [
                'required',
                'string',
                'max:10',
                Rule::unique((new DiningTable())->getTable(), 'table_number')->ignore($tableId),
            ],
            'capacity' => ['required', 'integer', 'min:1', 'max:20'],
            'status' => ['required', Rule::in(['available', 'occupied', 'reserved'])],
        ];
    }
}
