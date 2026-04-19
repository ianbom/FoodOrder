<?php

namespace App\Http\Requests\Customer;

use App\Models\DiningTable;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class EnterTableRequest extends FormRequest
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
        return [
            'table_number' => [
                'required',
                'string',
                'max:10',
                Rule::exists((new DiningTable)->getTable(), 'table_number')->where(
                    fn ($query) => $query->whereIn('status', ['available', 'occupied']),
                ),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'table_number.required' => 'Nomor meja wajib diisi.',
            'table_number.exists' => 'Nomor meja tidak ditemukan. Silakan cek kembali.',
        ];
    }
}
