<?php

namespace App\Modules\Scolarite\Requests;

use App\Modules\Scolarite\Enums\ScolariteType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreateScolariteRequest extends FormRequest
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
            "annee_id" => ["required", "integer", "exists:annee_universitaires,id"],
            "niveau_id" => ["required", "integer", "exists:niveaux,id"],
            "type" => ["required", Rule::enum(ScolariteType::class)],
            "montant" => ["required", "integer", "min:1"],
        ];
    }

    public function messages(): array
    {
        return [
            "annee_id.required" => "L'année universitaire est obligatoire.",
            "annee_id.integer" => "L'année universitaire sélectionnée est invalide.",
            "annee_id.exists" => "L'année universitaire sélectionnée n'existe pas.",
            "niveau_id.required" => "Le niveau est obligatoire.",
            "niveau_id.integer" => "Le niveau sélectionné est invalide.",
            "niveau_id.exists" => "Le niveau sélectionné n'existe pas.",
            "type.required" => "Le type de scolarité est obligatoire.",
            "type.enum" => "Le type de scolarité sélectionné est invalide.",
            "montant.required" => "Le montant est obligatoire.",
            "montant.integer" => "Le montant doit être un nombre entier.",
            "montant.min" => "Le montant doit être supérieur à 0.",
        ];
    }
}
