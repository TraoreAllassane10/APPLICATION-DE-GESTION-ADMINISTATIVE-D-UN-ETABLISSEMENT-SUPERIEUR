<?php

namespace App\Modules\Scolarite\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateScolariteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Seul le montant est modifiable (année, niveau et type identifient la scolarité).
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            "montant" => ["required", "integer", "min:1"],
        ];
    }

    public function messages(): array
    {
        return [
            "montant.required" => "Le montant est obligatoire.",
            "montant.integer" => "Le montant doit être un nombre entier.",
            "montant.min" => "Le montant doit être supérieur à 0.",
        ];
    }
}
