<?php

namespace App\Modules\Niveau\Services;

use App\Models\Niveau;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\Niveau\Repositories\NiveauRepository;
use Barryvdh\DomPDF\Facade\Pdf;

class NiveauService
{

    public function __construct(
        protected NiveauRepository $niveauRepository,
        protected AnneeAcademiqueService $anneeAcademiqueService
    ) {}

    // Pas de cache : la liste porte des agrégats de l'année de travail (inscrits, montants attendus et payés)
    // qui doivent être exacts après chaque inscription ou paiement.
    public function getAllNiveaux()
    {
        return $this->niveauRepository->all();
    }

    public function getNiveau(string $niveauId)
    {
        return $this->niveauRepository->find($niveauId);
    }

    public function createNiveau(array $data)
    {
        $niveau = $this->niveauRepository->create($data);


        return $niveau;
    }

    public function updateNiveau(Niveau $niveau, array $data)
    {
        $niveauModifie = $this->niveauRepository->update($niveau, $data);


        return $niveauModifie;
    }

    public function deleteNiveau(Niveau $niveau)
    {
        $niveauSupprime = $this->niveauRepository->delete($niveau);


        return $niveauSupprime;
    }

    public function getListeDeClasse(string $niveauId)
    {

        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        return $this->niveauRepository->ListeDeClasse($anneeActive->id, $niveauId);
    }

    public function getListeDeClasseEnPdf(string $niveauId)
    {

        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        $niveau = $this->getNiveau($niveauId);

        $listeDesEtudiants = $this->getListeDeClasse($niveauId);

        $pdf = Pdf::loadView('pdf.liste_classe', [
            "liste" => $listeDesEtudiants,
            "annee_academique" => $anneeActive->libelle,
            "filiere" => $niveau->nom
        ]);

        $nom_classe = str_replace('/', '_', $niveau->nom);

        return $pdf->stream("liste_de_classe_{$nom_classe}.pdf");
    }

}
