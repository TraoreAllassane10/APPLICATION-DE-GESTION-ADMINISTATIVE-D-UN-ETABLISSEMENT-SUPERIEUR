<?php

namespace App\Modules\Note\Requests;

use App\Models\Evaluation;
use App\Modules\Moyenne\Services\CalculMoyenneService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateNoteRequest extends FormRequest
{
    private ?Evaluation $evaluationCible = null;

    private bool $evaluationChargee = false;

    /**
     * Évaluation visée par la saisie (chargée une seule fois).
     */
    private function evaluationCible(): ?Evaluation
    {
        if (! $this->evaluationChargee) {
            $this->evaluationChargee = true;
            $id = $this->input('evaluation_id');
            $this->evaluationCible = is_numeric($id) ? Evaluation::find((int) $id) : null;
        }

        return $this->evaluationCible;
    }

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
        // La note est bornée par le barème de l'évaluation (/10 ou /20)
        $noteMaximale = $this->evaluationCible()?->note_maximale ?? 20;

        return [
            'evaluation_id' => ['required', 'integer', 'exists:evaluations,id'],
            'notes' => ['required', 'array', 'min:1'],
            'notes.*' => ['required', 'array'],
            'notes.*.inscription_id' => ['required', 'integer', 'exists:inscriptions,id'],
            'notes.*.valeur' => ['nullable', 'numeric', 'min:0', 'max:'.$noteMaximale],
            'notes.*.est_absent' => ['required', 'boolean'],
        ];
    }

    /**
     * Vérifie que chaque inscription appartient à une classe de l'enseignement,
     * pour l'année universitaire de la période de l'évaluation.
     */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                $evaluation = $this->evaluationCible();
                $notes = $this->input('notes');

                if (! $evaluation || ! is_array($notes) || $validator->errors()->isNotEmpty()) {
                    return;
                }

                $inscriptionsAutorisees = app(CalculMoyenneService::class)
                    ->inscriptionsConcernees($evaluation->enseignement, $evaluation->periode_academique)
                    ->map(fn ($id) => (int) $id)
                    ->all();

                foreach ($notes as $index => $note) {
                    if (! in_array((int) ($note['inscription_id'] ?? 0), $inscriptionsAutorisees, true)) {
                        $validator->errors()->add(
                            "notes.$index.inscription_id",
                            "Cet étudiant n'est pas inscrit dans une classe de cet enseignement pour l'année de l'évaluation."
                        );
                    }
                }
            },
        ];
    }

    /**
     * Get the validation error messages.
     */
    public function messages(): array
    {
        return [
            'evaluation_id.required' => "L'évaluation est obligatoire.",
            'evaluation_id.integer' => "L'évaluation doit être un entier.",
            'evaluation_id.exists' => "L'évaluation sélectionnée n'existe pas.",

            'notes.required' => 'Les notes sont obligatoires.',
            'notes.array' => 'Les notes doivent être un tableau.',
            'notes.min' => 'Au moins une note doit être renseignée.',
            'notes.*.required' => 'Chaque note est obligatoire.',
            'notes.*.array' => 'Chaque note doit être un tableau.',

            'notes.*.inscription_id.required' => "L'inscription est obligatoire.",
            'notes.*.inscription_id.integer' => "L'inscription doit être un entier.",
            'notes.*.inscription_id.exists' => "L'inscription sélectionnée n'existe pas.",

            // 'notes.*.valeur.required' => 'La valeur de la note est obligatoire.',
            'notes.*.valeur.numeric' => 'La valeur de la note doit être numérique.',
            'notes.*.valeur.min' => 'La valeur de la note doit être au moins égale à 0.',
            'notes.*.valeur.max' => 'La note ne peut pas dépasser :max (barème de l\'évaluation).',

            'notes.*.est_absent.required' => "Le statut d'absence est obligatoire.",
            'notes.*.est_absent.boolean' => "Le statut d'absence doit être un booléen.",
        ];
    }
}
