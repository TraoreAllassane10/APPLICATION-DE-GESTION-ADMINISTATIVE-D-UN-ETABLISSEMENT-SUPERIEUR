<?php

namespace App\Modules\Dashboard\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Etudiant;
use App\Models\Filiere;
use App\Models\Inscription;
use App\Models\Niveau;
use App\Models\Paiement;
use App\Models\Professeur;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\Evaluation\Services\EvaluationService;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __construct(
        protected AnneeAcademiqueService $anneeAcademiqueService,
        protected EvaluationService $evaluationService  
    ) {}
    public function index()
    {
        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        // Garanti par le middleware annee.requise ; garde-fou si la route est utilisée sans lui
        if (!$anneeActive) {
            abort(409, "Aucune année académique : contactez l'administrateur.");
        }

        // Statistiques globales (simples comptages, sans cache)
        $stats = [
            "totalEtudiants" => Etudiant::count(),
            "totalEnseignants" => Professeur::count(),
            "totalFilieres" => Filiere::count(),
            "totalClasses" => Niveau::count(),
        ];

        // Inscriptions de l'année de travail
        $totalInscriptions = Inscription::where("annee_universitaire_id", $anneeActive->id)->count();

        // Statistiques financiers
        $totalAttendu = Inscription::where("annee_universitaire_id", $anneeActive->id)->sum("montant_total");
        $totalPaye = Paiement::whereHas("inscription", function ($query) use ($anneeActive) {
            return $query->where("annee_universitaire_id", $anneeActive->id);
        })->sum("montant");
        $resteAPayer = $totalAttendu - $totalPaye;
        $tauxRecouvrement = $totalAttendu > 0 ? ceil(($totalPaye / $totalAttendu) * 100) : 0;


        // derniers paiements de l'année de travail (B22)
        $derniers_paiements = Paiement::with([
            "inscription",
            "inscription.etudiant",
            "inscription.niveaux"
        ])->whereHas("inscription", function ($query) use ($anneeActive) {
            return $query->where("annee_universitaire_id", $anneeActive->id);
        })->latest()->limit(5)->get();

        // dernieres inscriptions
        $dernieres_inscriptions = Inscription::with([
            "etudiant",
            "niveaux"
        ])->where("annee_universitaire_id", $anneeActive->id)
            ->latest()->limit(5)->get();
        
        // Dernieres evaluations
        $dernieres_evaluations = $this->evaluationService->getLastEvaluations();

        // Repartition des niveaux
        $couleurs = [
            '#3b82f6',
            '#8b5cf6',
            '#06b6d4',
            '#10b981',
            '#f59e0b',
            '#ef4444',
            '#6366f1',
        ];

        $niveaux = Niveau::withCount([
            'inscriptions as inscriptions_count' => function ($query) use ($anneeActive) {
                $query->where('annee_universitaire_id', $anneeActive->id);
            }
        ])->get();

        $repartitionNiveaux = $niveaux->map(function ($niveau, $index) use ($couleurs) {
            return [
                "niveau" => $niveau->nom,
                "inscrits" => $niveau->inscriptions_count,
                "couleur" => $couleurs[$index % count($couleurs)]
            ];
        });

        return Inertia::render(
            "dashboard",
            [
                "stats_globales" => [
                    "totalEtudiants" => $stats['totalEtudiants'],
                    "totalInscriptions" => $totalInscriptions,
                    "totalEnseignants" => $stats['totalEnseignants'],
                    "totalFilieres" => $stats['totalFilieres'],
                    "totalClasses" => $stats['totalClasses'],
                ],
                "stats_financiere" => [
                    "totalAttendu" => $totalAttendu,
                    "totalPaye" => $totalPaye,
                    "resteAPayer" => $resteAPayer,
                    "tauxRecouvrement" => $tauxRecouvrement
                ],
                "repartitionNiveaux" => $repartitionNiveaux,
                "derniers_paiements" => $derniers_paiements,
                "dernieres_inscriptions" => $dernieres_inscriptions,
                "dernieres_evaluations" => $dernieres_evaluations
            ]
        );
    }
}
