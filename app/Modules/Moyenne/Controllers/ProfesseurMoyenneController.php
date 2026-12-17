<?php

namespace App\Modules\Moyenne\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Bulletin;
use App\Models\Enseignement;
use App\Models\Moyenne;
use App\Models\Niveau;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\Moyenne\Requests\GetMoyennesRequest;
use App\Modules\Moyenne\Services\MoyenneService;
use App\Modules\PeriodeAcademique\Services\PeriodeAcademiqueService;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ProfesseurMoyenneController extends Controller
{
    public function __construct(
        protected PeriodeAcademiqueService $periodeAcademiqueService,
        protected MoyenneService $moyenneService,
        protected AnneeAcademiqueService $anneeAcademiqueService
    ) {}

    /**
     * Classes où le professeur enseigne sur l'année de travail, avec uniquement
     * ses enseignements de l'année (pas d'inscriptions : la page n'en a pas besoin).
     */
    public function index(Request $request)
    {
        $professeurId = Auth::user()->professeur->id;
        $anneeId = $this->anneeAcademiqueService->getAnneeActive()?->id;

        $sesEnseignements = function ($query) use ($professeurId, $anneeId) {
            $query->where('enseignements.professeur_id', $professeurId)
                ->where('enseignements.annee_universitaire_id', $anneeId);
        };

        $niveaux = Niveau::whereHas('enseignements', $sesEnseignements)
            ->with(['enseignements' => $sesEnseignements])
            ->orderBy('nom')
            ->get();

        $periodes = $this->periodeAcademiqueService->all();

        // ?classe=&enseignement=&periode= : présélection (liens du tableau de bord),
        // ignorée si la classe ou l'enseignement n'est pas à lui, ou si la période est inconnue
        $classe = $niveaux->firstWhere('id', $request->integer('classe'));
        $enseignementDemande = $request->integer('enseignement');
        $periodeDemandee = $request->integer('periode');

        return Inertia::render('EspaceProfesseur/moyenne/Index', [
            'niveaux' => $niveaux,
            'periodes' => $periodes,
            'filtres' => [
                'classe' => $classe?->id,
                'enseignement' => $classe?->enseignements->contains('id', $enseignementDemande) ? $enseignementDemande : null,
                'periode' => collect($periodes)->contains('id', $periodeDemandee) ? $periodeDemandee : null,
            ],
        ]);
    }

    public function getMoyennes(GetMoyennesRequest $request)
    {
        $classeId = (int) $request->validated('classeId');
        $enseignementId = (int) $request->validated('enseignementId');
        $periodeId = (int) $request->validated('periodeId');

        // Un professeur ne consulte que les moyennes de ses propres enseignements
        $this->verifierEnseignementDuProfesseur(Enseignement::find($enseignementId));

        $data = $this->moyenneService->getMoyennes($classeId, $enseignementId, $periodeId);

        return response()->json([
            'success' => true,
            'coefficient' => $data['coefficient'],
            'data' => $data['data'],
        ]);
    }

    public function updateAppreciation(Request $request, Moyenne $moyenne)
    {
        // Un professeur ne modifie que les appréciations de ses propres enseignements
        $this->verifierEnseignementDuProfesseur($moyenne->enseignement);

        $data = $request->validate([
            'appreciation' => ['required', 'string'],
        ]);

        // Bulletin publié = appréciation figée (elle est imprimée sur le bulletin)
        $bulletinPublie = Bulletin::withoutEagerLoads()
            ->where('inscription_id', $moyenne->inscription_id)
            ->where('periode_academique_id', $moyenne->periode_academique_id)
            ->where('statut', 'PUBLIE')
            ->exists();

        if ($bulletinPublie) {
            throw ValidationException::withMessages([
                'appreciation' => "Bulletin publié : l'appréciation ne peut plus être modifiée.",
            ]);
        }

        try {
            $moyenne->update([
                'appreciation' => $data['appreciation'],
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Appréciation mis à jour avec succès !',
            ]);
        } catch (Exception $e) {
            Log::error("Erreur survenue lors de la mise à jour d'une appreciation", ['error' => $e->getMessage()]);

            return response()->json([
                'success' => false,
                'message' => "La mise à jour de l'appréciation a échoué !",
            ], 500);
        }
    }

    private function verifierEnseignementDuProfesseur(?Enseignement $enseignement): void
    {
        if (! $enseignement || (int) $enseignement->professeur_id !== (int) Auth::user()->professeur?->id) {
            abort(403, 'Cet enseignement ne vous est pas attribué.');
        }
    }
}
