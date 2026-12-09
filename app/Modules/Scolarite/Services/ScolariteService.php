<?php

namespace App\Modules\Scolarite\Services;

use App\Models\Scolarite;
use App\Modules\Scolarite\Repositories\ScolariteRepository;
use Illuminate\Validation\ValidationException;

class ScolariteService
{
    public function __construct(
        protected ScolariteRepository $scolariteRepository
    ) {}

    public function getAllScolarites()
    {
        return $this->scolariteRepository->all();
    }

    /**
     * Crée une scolarité : une seule par (année, niveau, type).
     *
     * @throws ValidationException si la classe a déjà une scolarité de ce type pour cette année
     */
    public function createScolarite(array $data): Scolarite
    {
        if ($this->scolariteRepository->scolariteExiste($data['annee_id'], $data['niveau_id'], $data['type'])) {
            throw ValidationException::withMessages([
                'niveau_id' => "La classe sélectionnée a déjà une scolarité « {$data['type']} » pour cette année.",
            ]);
        }

        return $this->scolariteRepository->create($data);
    }

    /**
     * Seul le montant est modifiable : l'année, le niveau et le type identifient la scolarité.
     * Les inscriptions existantes ne changent pas (montants historisés).
     */
    public function updateScolarite(Scolarite $scolarite, array $data)
    {
        return $this->scolariteRepository->updateMontant($scolarite, (int) $data['montant']);
    }

    public function deleteScolarite(Scolarite $scolarite)
    {
        return $this->scolariteRepository->delete($scolarite);
    }
}
