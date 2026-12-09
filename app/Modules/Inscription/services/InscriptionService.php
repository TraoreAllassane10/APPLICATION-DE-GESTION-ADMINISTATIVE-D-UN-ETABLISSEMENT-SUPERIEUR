<?php

namespace App\Modules\Inscription\services;

use App\Models\FraisConfiguration;
use App\Models\Inscription;
use App\Models\Scolarite;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\Etudiant\Enums\StatutEtudiant;
use App\Modules\Etudiant\Services\EtudiantService;
use App\Modules\Inscription\repositories\InscriptionRepository;
use App\Modules\Niveau\Services\NiveauService;
use App\Modules\Scolarite\Enums\ScolariteType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InscriptionService
{
    public function __construct(
        protected InscriptionRepository $inscriptionRepository,
        protected AnneeAcademiqueService $anneeAcademiqueService,
        protected EtudiantService $etudiantService,
        protected NiveauService $niveauService
    ) {}

    public function all(Request $request)
    {
        $niveaux = $this->niveauService->getAllNiveaux();

        // Annee universitaire active
        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        $inscriptions = $this->inscriptionRepository->all($request);

        // Statistiques
        $nombreTotalInscription = $this->inscriptionRepository->totalInscription();

        $nombreInscriptionAnneeActive = $this->inscriptionRepository->totalInscriptionAnneeActive($anneeActive->id);

        $recetteAnneeActive = $this->inscriptionRepository->totalRecetteAnneeActive($anneeActive->id);

        $totalVerseAnneeActive = $this->inscriptionRepository->totalEncaisseAnneActive($anneeActive->id);

        return [
            "niveaux" => $niveaux,
            "inscriptions" => $inscriptions,
            "stats" => [
                "total_inscription" => $nombreTotalInscription,
                "total_inscription_annee" => $nombreInscriptionAnneeActive,
                "recette_annee_active" => $recetteAnneeActive,
                "total_verse_annee_active" => $totalVerseAnneeActive
            ]
        ];
    }

    public function find(string $inscription)
    {
        return $this->inscriptionRepository->find($inscription);
    }

    /**
     * Crée une inscription avec ses niveaux (transaction).
     *
     * @throws ValidationException pour toute erreur métier (déjà inscrit, tarifs manquants, réduction invalide)
     */
    public function create(array $data): Inscription
    {
        $etudiant = $this->etudiantService->findByIp($data['etudiant_ip']);
        $anneeUniversitaire = $this->anneeAcademiqueService->find($data['annee_id']);

        if (!$etudiant || !$anneeUniversitaire) {
            throw ValidationException::withMessages([
                'etudiant_ip' => "L'étudiant ou l'année universitaire est introuvable.",
            ]);
        }

        // Une seule inscription par étudiant et par année
        if ($this->etudiantDejaInscriptionDurantAnneeSelectionnee($etudiant->ip, $anneeUniversitaire->id)) {
            throw ValidationException::withMessages([
                'etudiant_ip' => "Cet étudiant est déjà inscrit pour l'année sélectionnée.",
            ]);
        }

        // Frais annexes de l'année de l'inscription (B3)
        $fraisAnnexe = FraisConfiguration::where("type", "frais_annexe")
            ->where("annee_universitaire_id", $anneeUniversitaire->id)
            ->first();

        if (!$fraisAnnexe) {
            throw ValidationException::withMessages([
                'annee_id' => "Aucun frais annexe n'est défini pour l'année {$anneeUniversitaire->libelle}.",
            ]);
        }

        $scolariteApresReduction = $this->calculerScolariteApresReduction(
            $etudiant->statut,
            $data['niveaux'],
            $anneeUniversitaire->id,
            $data
        );

        $montantTotalScolarite = $fraisAnnexe->montant + $scolariteApresReduction;

        return DB::transaction(function () use ($data, $fraisAnnexe, $scolariteApresReduction, $montantTotalScolarite, $etudiant, $anneeUniversitaire) {
            $inscription = $this->inscriptionRepository->create($data, $fraisAnnexe, $scolariteApresReduction, $montantTotalScolarite, $etudiant, $anneeUniversitaire);

            $inscription->niveaux()->attach($data['niveaux']);

            return $inscription;
        });
    }

    /**
     * Modifie une inscription (transaction). Les tarifs utilisés sont ceux de l'année
     * de l'inscription ; les frais annexes historisés dans l'inscription sont conservés.
     * La modification reste permise même si le total devient inférieur au déjà payé
     * (décision du propriétaire).
     *
     * @throws ValidationException pour toute erreur métier (tarifs manquants, réduction invalide)
     */
    public function update(Inscription $inscription, array $data): Inscription
    {
        $scolariteApresReduction = $this->calculerScolariteApresReduction(
            $inscription->etudiant->statut,
            $data['niveaux'],
            $inscription->annee_universitaire_id,
            $data
        );

        $montantTotalScolarite = $inscription->frais_annexe + $scolariteApresReduction;

        return DB::transaction(function () use ($inscription, $data, $scolariteApresReduction, $montantTotalScolarite) {
            $this->inscriptionRepository->update($inscription, $data, $scolariteApresReduction, $montantTotalScolarite);

            $inscription->niveaux()->sync($data['niveaux']);

            return $inscription;
        });
    }

    /**
     * Somme des scolarités des niveaux choisis (année donnée), moins la réduction.
     * Réduction : montant fixe prioritaire (≤ scolarité), sinon taux 0–100 % arrondi.
     *
     * @throws ValidationException
     */
    private function calculerScolariteApresReduction(mixed $statutEtudiant, array $niveaux, int $anneeId, array $data): int
    {
        // Type de scolarité selon le statut de l'étudiant
        $typeScolarite = $statutEtudiant == StatutEtudiant::NAFF->value ? ScolariteType::NAFF->value : ScolariteType::AFFECTE->value;

        // Scolarités des niveaux choisis, pour l'année de l'inscription (B3)
        $scolarites = Scolarite::whereIn("niveau_id", $niveaux)
            ->where("annee_universitaire_id", $anneeId)
            ->whereIn("type", [$typeScolarite, ScolariteType::LICENCE->value])
            ->get();

        if ($scolarites->count() !== count($niveaux)) {
            throw ValidationException::withMessages([
                'niveaux' => "Certains niveaux sélectionnés n'ont pas de scolarité définie pour cette année.",
            ]);
        }

        $scolarite = (int) $scolarites->sum("montant");

        $tauxReduction    = $data['taux_reduction'] ?? null;
        $montantReduction = $data['montant_reduction'] ?? null;

        if ($montantReduction !== null && $montantReduction > 0) {
            if ($montantReduction > $scolarite) {
                throw ValidationException::withMessages([
                    'montant_reduction' => "Le montant de réduction ({$montantReduction}) ne peut pas dépasser la scolarité de référence ({$scolarite}).",
                ]);
            }
            $reductionCalculee = (int) $montantReduction;
        } elseif ($tauxReduction !== null && $tauxReduction > 0) {
            $reductionCalculee = (int) round(($scolarite * $tauxReduction) / 100);
        } else {
            $reductionCalculee = 0;
        }

        return $scolarite - $reductionCalculee;
    }

    public function delete(Inscription $inscription)
    {
        $inscriptionSupprimee = $this->inscriptionRepository->delete($inscription);

        // Vider le cache de statistique

        return $inscriptionSupprimee;
    }

    public function etudiantDejaInscriptionDurantAnneeSelectionnee($etudiantId, $anneeId)
    {
        return Inscription::where("etudiant_ip", $etudiantId)
            ->where("annee_universitaire_id", $anneeId)->first();
    }
}
