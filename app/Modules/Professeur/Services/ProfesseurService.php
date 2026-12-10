<?php

namespace App\Modules\Professeur\Services;

use App\Models\Enseignement;
use App\Models\Professeur;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\Professeur\Repositories\ProfesseurRepository;
use Illuminate\Support\Facades\DB;

class ProfesseurService
{

    public function __construct(
        protected ProfesseurRepository $professeurRepository,
        protected AnneeAcademiqueService $anneeAcademiqueService
    ) {}

    public function getAllProfesseursPaginate(string $search)
    {
        return $this->professeurRepository->paginate($search);
    }

    public function getAllProfesseurs()
    {
        return $this->professeurRepository->all();
    }

    public function getAllProfesseur(Professeur $professeur)
    {
        return $this->professeurRepository->find($professeur);
    }


    public function getProfesseurByUserId(string $userId)
    {
        return $this->professeurRepository->findByUserId($userId);
    }

    public function getProfesseurNonEnregistreDabord()
    {
        return $this->professeurRepository->professeurNonEnregistreDabord();
    }

    /**
     * Fiche, compte et disciplines enregistrés dans une seule transaction.
     * Les erreurs remontent au contrôleur (422 pour une erreur métier) : rien n'est enregistré à moitié.
     */
    public function createProfesseur(array $data)
    {
        return DB::transaction(function () use ($data) {
            $anneeActive = $this->anneeAcademiqueService->getAnneeActive();
            $professeur = $this->professeurRepository->create($data);

            foreach ($data['cours_enseignes'] ?? [] as $coursId) {
                $professeur->enseignements()->create([
                    "cours_id" => $coursId,
                    "annee_universitaire_id" => $anneeActive->id
                ]);
            }

            return $professeur;
        });
    }

    public function updateProfesseur(Professeur $professeur, array $data)
    {
        return $this->professeurRepository->update($professeur, $data);
    }

    public function deleteProfesseur(Professeur $professeur)
    {
        $professeurSupprime = $this->professeurRepository->delete($professeur);

        // Vider le cache de statistique

        return $professeurSupprime;
    }
}
