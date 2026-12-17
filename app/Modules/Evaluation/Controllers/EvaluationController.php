<?php

namespace App\Modules\Evaluation\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Enseignement\Services\EnseignementService;
use App\Modules\Evaluation\Enums\TypeEvaluationEnum;
use App\Modules\Evaluation\Requests\CreateEvaluationRequest;
use App\Modules\Evaluation\Requests\UpdateEvaluationRequest;
use App\Modules\Evaluation\Services\EvaluationService;
use App\Modules\PeriodeAcademique\Services\PeriodeAcademiqueService;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class EvaluationController extends Controller
{
    public function __construct(
        public EnseignementService $enseignementService,
        public PeriodeAcademiqueService $periodeAcademiqueService,
        public EvaluationService $evaluationService
    ) {}
    public function index(Request $request)
    {
        $filtreEnseignement = $request->query('enseignement') ?? "all";
        $filtrePeriode = $request->query('periode') ?? "all";

        $evaluations = $this->evaluationService->getEvaluationsPaginate($filtreEnseignement, $filtrePeriode, $request->query('saisie'));
        $enseignements = $this->enseignementService->getEnseignements();
        $periodes = $this->periodeAcademiqueService->all();

        return Inertia::render('evaluation/Index', [
            "evaluations" => $evaluations,
            "enseignements" => $enseignements,
            "periodes" => $periodes,
            "filters" => $request->only(["enseignement", "periode", "saisie"])
        ]);
    }

    public function create(Request $request)
    {
        $enseignements = $this->enseignementService->getEnseignements();
        $periodes = $this->periodeAcademiqueService->all();

        // ?enseignement=&periode= : présélection (liens du tableau de bord),
        // ignorée si l'élément n'appartient pas aux listes proposées
        $enseignementDemande = $request->integer('enseignement');
        $periodeDemandee = $request->integer('periode');

        return Inertia::render('evaluation/Create', [
            "enseignements" => $enseignements,
            "periodes" => $periodes,
            "type_evaluations" => TypeEvaluationEnum::cases(),
            "valeursInitiales" => [
                "enseignement" => $enseignements->contains('id', $enseignementDemande) ? $enseignementDemande : null,
                "periode" => collect($periodes)->contains('id', $periodeDemandee) ? $periodeDemandee : null,
            ],
        ]);
    }
    
    public function store(CreateEvaluationRequest $createEvaluationRequest)
    {
        try {
            $data = $createEvaluationRequest->validated();

            $this->evaluationService->createEvaluation($data);

            // Formulaire <Form> d'Inertia : le toast de succès est affiché par le front (onSuccess)
            return to_route('evaluations');
        } catch (Exception $e) {
            Log::error("La création d'evaluation a echoué !", ["erreur" => $e->getMessage()]);

            // Erreur globale (pas liée à un champ) : affichée en toast par le front
            throw ValidationException::withMessages([
                'formulaire' => "La création d'evaluation a echouée !",
            ]);
        }
    }

    public function edit(string $evaluation)
    {
        $evaluation = $this->evaluationService->getEvaluation($evaluation);

        return Inertia::render("evaluation/Edit", [
            "evaluation" => $evaluation,
            "type_evaluations" => TypeEvaluationEnum::cases()
        ]);
    }

    public function update(UpdateEvaluationRequest $updateEvaluationRequest, string $evaluation) 
    {
        try {
            $data = $updateEvaluationRequest->validated();

            $this->evaluationService->updateEvaluation($evaluation, $data);

            // Formulaire <Form> d'Inertia : le toast de succès est affiché par le front (onSuccess)
            return to_route('evaluations');
        } catch (ValidationException $e) {
            // Erreur métier (ex. barème incompatible avec les notes saisies) : affichée en toast,
            // comme avant la migration, sous la clé globale « formulaire »
            throw ValidationException::withMessages([
                'formulaire' => collect($e->errors())->flatten()->first(),
            ]);
        } catch (Exception $e) {
            Log::error("La Modification d'evaluation a echouée !", ["erreur" => $e->getMessage()]);

            throw ValidationException::withMessages([
                'formulaire' => "La Modification d'evaluation a echouée !",
            ]);
        }
    }

    public function destroy(string $evaluation)
    {
        try {

            $this->evaluationService->deleteEvaluation($evaluation);

            return response()->json([
                "success" => true,
                "message" => "Evaluation supprimée avec succès"
            ]);
        } catch (Exception $e) {
            Log::error("La suppression d'evaluation a echoué !", ["erreur" => $e->getMessage()]);

            return response()->json([
                "success" => false,
                "message" => "La suppression d'evaluation a echouée !"
            ]);
        }
    }
}
