<?php

namespace App\Modules\Moyenne\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Paramètres de la recherche des moyennes (classe, enseignement, période).
 * Un paramètre manquant ou invalide renvoie un 422 au lieu d'un TypeError (B21).
 */
class GetMoyennesRequest extends FormRequest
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
            'classeId' => ['required', 'integer', 'exists:niveaux,id'],
            'enseignementId' => ['required', 'integer', 'exists:enseignements,id'],
            'periodeId' => ['required', 'integer', 'exists:periode_academiques,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'classeId.required' => 'La classe est obligatoire.',
            'classeId.integer' => 'La classe est invalide.',
            'classeId.exists' => "Cette classe n'existe pas.",
            'enseignementId.required' => "L'enseignement est obligatoire.",
            'enseignementId.integer' => "L'enseignement est invalide.",
            'enseignementId.exists' => "Cet enseignement n'existe pas.",
            'periodeId.required' => 'La période est obligatoire.',
            'periodeId.integer' => 'La période est invalide.',
            'periodeId.exists' => "Cette période n'existe pas.",
        ];
    }
}
