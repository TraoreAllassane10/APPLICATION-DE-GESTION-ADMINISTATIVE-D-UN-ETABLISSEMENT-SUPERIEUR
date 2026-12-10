<?php

namespace App\Modules\Enseignement\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCoefficientClasseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Coefficient d'un enseignement dans une classe (pondère la moyenne générale du bulletin).
     * Le maximum 999,99 est la limite de la colonne decimal(5,2), pas une règle métier.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'classeId' => ['required', 'integer', 'exists:niveaux,id'],
            'coefficient' => ['required', 'numeric', 'gt:0', 'max:999.99', 'decimal:0,2'],
        ];
    }

    public function messages(): array
    {
        return [
            'classeId.required' => 'La classe est obligatoire.',
            'classeId.integer' => 'La classe est invalide.',
            'classeId.exists' => "Cette classe n'existe pas.",
            'coefficient.required' => 'Le coefficient est obligatoire.',
            'coefficient.numeric' => 'Le coefficient doit être un nombre.',
            'coefficient.gt' => 'Le coefficient doit être supérieur à 0.',
            'coefficient.max' => 'Le coefficient ne peut pas dépasser 999,99.',
            'coefficient.decimal' => 'Le coefficient accepte au plus 2 décimales.',
        ];
    }
}
