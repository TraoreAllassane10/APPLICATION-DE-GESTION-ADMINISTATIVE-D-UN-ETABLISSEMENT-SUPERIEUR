<?php

namespace App\Modules\Professeur\Requests;

use App\Models\Professeur;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Option 1 : nouvel enseignant (identité, email et mot de passe obligatoires).
 * Option 2 : enseignant existant (professeur_id) ; son identité n'est pas ressaisie,
 * email et mot de passe sont facultatifs (vides : identifiants actuels conservés).
 */
class CreateProfesseurRequest extends FormRequest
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
        $existant = (int) $this->input('option') === 2;

        // Enseignant existant : son propre compte et sa propre fiche ne bloquent pas l'unicité de l'email
        $professeur = $existant && is_numeric($this->input('professeur_id'))
            ? Professeur::find($this->input('professeur_id'))
            : null;

        $identite = $existant ? ['nullable', 'exclude'] : ['required'];

        return [
            'option' => ['required', 'integer', 'in:1,2'],
            'professeur_id' => ['exclude_unless:option,2', 'required', 'integer', 'exists:professeurs,id'],
            'matricule' => [...$identite, 'string', 'max:255'],
            'nom_prenom' => [...$identite, 'string', 'max:255'],
            'sexe' => [...$identite, 'string', 'in:M,F'],
            'date_naissance' => [...$identite, 'date'],
            'pays' => [...$identite, 'string', 'max:255'],
            'specialite' => [...$identite, 'string', 'max:255'],
            'telephone' => $existant ? ['nullable', 'exclude'] : ['nullable', 'string', 'max:255'],
            'email' => [
                $existant ? 'nullable' : 'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($professeur?->user_id),
                Rule::unique('professeurs', 'email')->ignore($professeur?->id),
            ],
            // Pas de règle de longueur (décision du propriétaire)
            'password' => [$existant ? 'nullable' : 'required', 'string'],
            'diplome' => ['required', 'string', 'max:255'],
            'grade' => ['required', 'numeric'],
            'statut' => ['required', 'numeric'],
            'annee_prise_fonction' => ['required', 'numeric'],
            'formation_continue' => ['nullable', 'numeric'],
            'nombre_heure_cours_prevue' => ['nullable', 'numeric'],
            'nombre_heure_cours_realise' => ['nullable', 'numeric'],
            'cours_enseignes' => ['nullable', 'array'],
            'cours_enseignes.*' => ['integer', 'distinct', 'exists:cours,id'],
        ];
    }

    public function messages()
    {
        return [
            'option.required' => "L'option est obligatoire.",
            'option.integer' => "L'option doit être un nombre entier.",
            'option.in' => "L'option choisie est invalide.",
            'professeur_id.required' => "Sélectionnez l'enseignant.",
            'professeur_id.exists' => "L'enseignant sélectionné n'existe pas.",
            'matricule.required' => 'Le matricule est obligatoire.',
            'matricule.string' => 'Le matricule doit être une chaîne de caractères.',
            'nom_prenom.required' => 'Le nom et prénom sont obligatoires.',
            'nom_prenom.string' => 'Le nom et prénom doivent être une chaîne de caractères.',
            'sexe.required' => 'Le sexe est obligatoire.',
            'sexe.in' => 'Le sexe doit être M ou F.',
            'date_naissance.required' => 'La date de naissance est obligatoire.',
            'date_naissance.date' => 'La date de naissance est invalide.',
            'pays.required' => 'Le pays est obligatoire.',
            'pays.string' => 'Le pays doit être une chaîne de caractères.',
            'specialite.required' => 'La spécialité est obligatoire.',
            'specialite.string' => 'La spécialité doit être une chaîne de caractères.',
            'telephone.string' => 'Le téléphone doit être une chaîne de caractères.',
            'email.required' => "L'email est obligatoire.",
            'email.email' => "L'email est invalide.",
            'email.unique' => 'Cet email est déjà utilisé par un autre compte.',
            'password.required' => 'Le mot de passe est obligatoire.',
            'password.string' => 'Le mot de passe doit être une chaîne de caractères.',
            'diplome.required' => 'Le diplôme est obligatoire.',
            'diplome.string' => 'Le diplôme doit être une chaîne de caractères.',
            'grade.required' => 'Le grade est obligatoire.',
            'grade.numeric' => 'Le grade doit être un nombre.',
            'statut.required' => 'Le statut est obligatoire.',
            'statut.numeric' => 'Le statut doit être un nombre.',
            'annee_prise_fonction.required' => "L'année de prise de fonction est obligatoire.",
            'annee_prise_fonction.numeric' => "L'année de prise de fonction doit être un nombre.",
            'formation_continue.numeric' => 'La formation continue doit être un nombre.',
            'nombre_heure_cours_prevue.numeric' => "Le nombre d'heures de cours prévues doit être un nombre.",
            'nombre_heure_cours_realise.numeric' => "Le nombre d'heures de cours réalisées doit être un nombre.",
            'cours_enseignes.array' => 'Les disciplines sont invalides.',
            'cours_enseignes.*.exists' => "Une des disciplines sélectionnées n'existe pas.",
            'cours_enseignes.*.distinct' => 'Une discipline est sélectionnée plusieurs fois.',
        ];
    }
}
