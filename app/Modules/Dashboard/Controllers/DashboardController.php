<?php

namespace App\Modules\Dashboard\Controllers;

use App\Enums\RoleUser;
use App\Http\Controllers\Controller;
use App\Models\Etudiant;
use App\Models\Filiere;
use App\Models\Inscription;
use App\Models\Niveau;
use App\Models\Paiement;
use App\Models\Professeur;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\Dashboard\Services\InspecteurDashboardService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __construct(
        protected AnneeAcademiqueService $anneeAcademiqueService,
        protected InspecteurDashboardService $inspecteurDashboardService
    ) {}

    /**
     * Chaque rôle ne reçoit que les données qu'il a le droit de voir :
     * - finances et derniers paiements : Administrateur, Comptable ;
     * - dernières inscriptions : Administrateur, Comptable, Secrétaire de scolarité ;
     * - bloc pédagogique (indicateurs, classes, mentions, dernières évaluations) : Administrateur, Inspecteur pédagogique.
     * Les props Inertia sont lisibles dans le navigateur : ne jamais envoyer une donnée
     * qu'on se contente de masquer à l'écran.
     */
    public function index(Request $request)
    {
        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        // Garanti par le middleware annee.requise ; garde-fou si la route est utilisée sans lui
        if (! $anneeActive) {
            abort(409, "Aucune année académique : contactez l'administrateur.");
        }

        $user = $request->user();

        $voitFinances = $user->hasAnyRole([
            RoleUser::ADMINISTRATEUR->value,
            RoleUser::COMPTABLE->value,
        ]);
        $voitInscriptions = $voitFinances || $user->hasRole(RoleUser::SCOLARITE->value);
        $voitPedagogie = $user->hasAnyRole([
            RoleUser::ADMINISTRATEUR->value,
            RoleUser::INSPECTEUR_PEDAGOGIQUE->value,
        ]);

        // Données communes à tous les rôles (simples comptages, sans cache)
        $props = [
            'stats_globales' => [
                'totalEtudiants' => Etudiant::count(),
                'totalInscriptions' => Inscription::where('annee_universitaire_id', $anneeActive->id)->count(),
                'totalEnseignants' => Professeur::count(),
                'totalFilieres' => Filiere::count(),
                'totalClasses' => Niveau::count(),
            ],
            'repartitionNiveaux' => $this->repartitionNiveaux($anneeActive->id),
        ];

        if ($voitFinances) {
            $props['stats_financiere'] = $this->statsFinancieres($anneeActive->id);

            // Derniers paiements de l'année de travail (B22)
            $props['derniers_paiements'] = Paiement::with([
                'inscription',
                'inscription.etudiant',
                'inscription.niveaux',
            ])->whereHas('inscription', function ($query) use ($anneeActive) {
                return $query->where('annee_universitaire_id', $anneeActive->id);
            })->latest()->limit(5)->get();
        }

        if ($voitInscriptions) {
            $props['dernieres_inscriptions'] = Inscription::with([
                'etudiant',
                'niveaux',
            ])->where('annee_universitaire_id', $anneeActive->id)
                ->latest()->limit(5)->get();
        }

        if ($voitPedagogie) {
            // ?periode=<id> : période choisie dans le tableau de bord (ignorée si hors de l'année)
            $props['pedagogie'] = $this->inspecteurDashboardService->getBlocPedagogique(
                $anneeActive,
                $request->integer('periode') ?: null
            );
        }

        return Inertia::render('dashboard', $props);
    }

    /**
     * Montants attendus, encaissés et taux de recouvrement de l'année.
     */
    private function statsFinancieres(int $anneeId): array
    {
        $totalAttendu = Inscription::where('annee_universitaire_id', $anneeId)->sum('montant_total');
        $totalPaye = Paiement::whereHas('inscription', function ($query) use ($anneeId) {
            return $query->where('annee_universitaire_id', $anneeId);
        })->sum('montant');

        return [
            'totalAttendu' => $totalAttendu,
            'totalPaye' => $totalPaye,
            'resteAPayer' => $totalAttendu - $totalPaye,
            'tauxRecouvrement' => $totalAttendu > 0 ? ceil(($totalPaye / $totalAttendu) * 100) : 0,
        ];
    }

    /**
     * Nombre d'inscrits de l'année par niveau, avec une couleur par niveau.
     */
    private function repartitionNiveaux(int $anneeId)
    {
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
            'inscriptions as inscriptions_count' => function ($query) use ($anneeId) {
                $query->where('annee_universitaire_id', $anneeId);
            },
        ])->get();

        return $niveaux->map(function ($niveau, $index) use ($couleurs) {
            return [
                'niveau' => $niveau->nom,
                'inscrits' => $niveau->inscriptions_count,
                'couleur' => $couleurs[$index % count($couleurs)],
            ];
        });
    }
}
