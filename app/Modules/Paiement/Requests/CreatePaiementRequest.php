<?php

namespace App\Modules\Paiement\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreatePaiementRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            "reference" => ["required", "string", "max:100", "unique:paiements,reference"],
            "date_paiement" => ["required", "date"],
            "methode_paiement" => ["required", "string", "max:50"],
            "montant" => ["required", "integer", "min:1"],
        ];
    }

    /**
     * Nettoie la référence avant validation pour éviter les doublons dus aux espaces.
     */
    protected function prepareForValidation(): void
    {
        if (is_string($this->reference)) {
            $this->merge(['reference' => trim($this->reference)]);
        }
    }

    public function messages(): array
    {
        return [
            'reference.required' => 'La référence du paiement est requise.',
            'reference.max' => 'La référence ne peut pas dépasser 100 caractères.',
            'reference.unique' => 'Cette référence de paiement existe déjà.',
            'date_paiement.required' => 'La date du paiement est requise.',
            'date_paiement.date' => "La date du paiement n'est pas valide.",
            'methode_paiement.required' => 'La méthode de paiement est requise.',
            'methode_paiement.max' => 'La méthode de paiement ne peut pas dépasser 50 caractères.',
            'montant.required' => 'Le montant est requis.',
            'montant.integer' => 'Le montant doit être un nombre entier (FCFA).',
            'montant.min' => 'Le montant doit être supérieur à 0.',
        ];
    }
}
