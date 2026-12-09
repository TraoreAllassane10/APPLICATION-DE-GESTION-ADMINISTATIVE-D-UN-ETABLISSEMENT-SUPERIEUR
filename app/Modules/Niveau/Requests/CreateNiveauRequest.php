<?php

namespace App\Modules\Niveau\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateNiveauRequest extends FormRequest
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
            "nom" => ["required", "string", "max:255"],
            "filiere_id" => ["required", "integer", "exists:filieres,id"],
        ];
    }

    public function messages(): array
    {
        return [
            "nom.required" => "Le nom du niveau est requis.",
            "nom.string" => "Le nom du niveau doit être un texte.",
            "nom.max" => "Le nom du niveau ne doit pas dépasser 255 caractères.",
            "filiere_id.required" => "Veuillez choisir une filière.",
            "filiere_id.integer" => "La filière sélectionnée est invalide.",
            "filiere_id.exists" => "La filière sélectionnée n'existe pas.",
        ];
    }
}
