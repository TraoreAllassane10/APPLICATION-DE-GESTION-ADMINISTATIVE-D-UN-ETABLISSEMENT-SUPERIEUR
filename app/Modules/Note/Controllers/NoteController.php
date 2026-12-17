<?php

namespace App\Modules\Note\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Evaluation\Services\EvaluationService;
use App\Modules\Note\Requests\UpdateNoteRequest;
use App\Modules\Note\Services\NoteService;
use Exception;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class NoteController extends Controller
{
    public function __construct(
        protected NoteService $noteService,
        protected EvaluationService $evaluationService
    ) {}
    public function create(string $evaluation)
    {
        $evaluation = $this->evaluationService->getEvaluation($evaluation);
        return Inertia::render('note/Saisie', [
            "evaluation" => $evaluation
        ]);
    }

    public function update(UpdateNoteRequest $request)
    {
        try {
            $data = $request->validated();

            $this->noteService->createOrUpdateNote($data);

            return response()->json([
                "success" => true,
                "message" => "Notes enregistrées avec succès !"
            ]);
        } catch (ValidationException $e) {
            // Erreur métier (ex. bulletin publié) : 422, message affiché par le front
            throw $e;
        } catch (Exception $e) {
            Log::error("L'enregistrement des notes a echoué !", ["error" => $e->getMessage()]);
            return response()->json([
                "success" => false,
                "message" => "L'enregistrement des notes a echoué !"
            ]);
        }
    }
}
