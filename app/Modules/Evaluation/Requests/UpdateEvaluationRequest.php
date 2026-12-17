<?php

namespace App\Modules\Evaluation\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateEvaluationRequest extends FormRequest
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
            'type' => ['required', 'string', 'max:255'],
            'titre' => ['required', 'string', 'min:3', 'max:255'],
            'date' => ['required'],
            'note_maximale' => ['required', 'integer', 'in:10,20'],
            'coefficient' => ['required', 'integer', 'min:1'],
        ];
    }

    /**
     * Get the validation messages that apply to the request.
     */
    public function messages(): array
    {
        return [
            // Messages affichés sous les champs : identiques à ceux de l'ancien schéma zod du formulaire
            'type.required' => "Veuillez selectionner le type d'évaluation",
            'type.string' => 'Le type doit être une chaîne de caractères.',
            'type.max' => 'Le type ne peut pas dépasser 255 caractères.',
            'titre.required' => 'Titre trop court',
            'titre.min' => 'Titre trop court',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne peut pas dépasser 255 caractères.',
            'date.required' => "Veuillez selectionner la date d'evaluation",
            'note_maximale.required' => 'La note maximale doit être 10 ou 20',
            'note_maximale.integer' => 'La note maximale doit être 10 ou 20',
            'note_maximale.in' => 'La note maximale doit être 10 ou 20',
            'coefficient.required' => 'Veuillez saisir le coefficient',
            'coefficient.integer' => 'Le coefficient doit être un entier.',
            'coefficient.min' => 'Veuillez saisir le coefficient',
        ];
    }
}
