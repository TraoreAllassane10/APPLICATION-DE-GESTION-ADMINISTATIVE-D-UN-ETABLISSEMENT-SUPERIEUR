<?php

namespace App\Modules\Moyenne\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Moyenne;
use App\Modules\Moyenne\Requests\GetMoyennesRequest;
use App\Modules\Moyenne\Services\MoyenneService;
use App\Modules\PeriodeAcademique\Services\PeriodeAcademiqueService;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class ProfesseurMoyenneController extends Controller
{
    public function __construct(
        protected PeriodeAcademiqueService $periodeAcademiqueService,
        protected MoyenneService $moyenneService
    ) {}
    public function index(Request $request)
    {
        $user = Auth::user();

        $niveaux = $user->professeur
            ->enseignements()
            ->with("niveaux.enseignements", "niveaux.inscriptions")
            ->get()
            ->pluck("niveaux")
            ->flatten()
            ->unique('id')
            ->values();

        $periodes = $this->periodeAcademiqueService->all();

        return Inertia::render('EspaceProfesseur/moyenne/Index', [
            "niveaux" => $niveaux,
            "periodes" => $periodes
        ]);
    }

    public function getMoyennes(GetMoyennesRequest $request)
    {
        $classeId = (int) $request->validated('classeId');
        $enseignementId = (int) $request->validated('enseignementId');
        $periodeId = (int) $request->validated('periodeId');

        $data = $this->moyenneService->getMoyennes($classeId, $enseignementId, $periodeId);

        return response()->json([
            "success" => true,
            "coefficient" => $data['coefficient'],
            "data" => $data['data']
        ]);
    }

    public function updateAppreciation(Request $request, Moyenne $moyenne) {
        $data = $request->validate([
            "appreciation" => ["required", "string"]
        ]);

        try {
            $moyenne->update([
                "appreciation" => $data['appreciation']
            ]);

            return response()->json([
                "success" => true,
                "message" => "Appréciation mis à jour avec succès !"
            ]);
        } catch (Exception $e) {
           Log::info("Erreur survenue lors de la mise à jour d'une appreciation", ["error" => $e->getMessage()]);
        }
    }
}
