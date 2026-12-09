<?php

namespace App\Modules\FraisAnnexe\Requests;

use App\Modules\FraisAnnexe\Enums\TypeFrais;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

// Validation de la modification des frais annexes d'une année
class UpdateFraisAnnexeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'annee_id' => [
                'required',
                'integer',
                'exists:annee_universitaires,id',
                // Une seule ligne de frais annexes par année (lue à l'inscription)
                Rule::unique('frais_configurations', 'annee_universitaire_id')
                    ->where('type', TypeFrais::FRAIS_ANNEXE->value)->ignore($this->route('frais')),
            ],
            'montant' => ['required', 'integer', 'min:0', 'max:100000000'],
        ];
    }

    public function messages(): array
    {
        return [
            'annee_id.required' => "L'année universitaire est requise.",
            'annee_id.integer' => "L'année universitaire n'est pas valide.",
            'annee_id.exists' => "L'année universitaire sélectionnée n'existe pas.",
            'annee_id.unique' => 'Des frais annexes sont déjà définis pour cette année.',
            'montant.required' => 'Le montant est requis.',
            'montant.integer' => 'Le montant doit être un nombre entier (FCFA).',
            'montant.min' => 'Le montant doit être positif ou nul.',
            'montant.max' => 'Le montant ne peut pas dépasser 100 000 000 FCFA.',
        ];
    }
}
