<?php

namespace App\Modules\Dashboard\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Professeur;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\Dashboard\Services\ProfesseurDashboardService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProfesseurDashboardController extends Controller
{
    public function __construct(
        protected AnneeAcademiqueService $anneeAcademiqueService,
        protected ProfesseurDashboardService $professeurDashboardService
    ) {}

    public function index(Request $request)
    {
        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        $professeur = Professeur::where('user_id', $request->user()->id)->firstOrFail();

        return Inertia::render('EspaceProfesseur/dashboard', [
            'nomProfesseur' => $professeur->nom_prenom,
            // ?periode= : semestre choisi (sinon la période en cours)
            'tableau' => $this->professeurDashboardService->getTableau(
                $anneeActive,
                $professeur->id,
                $request->integer('periode') ?: null
            ),
        ]);
    }
}
