<?php

namespace App\Modules\Scolarite\Controllers;


use App\Http\Controllers\Controller;
use App\Models\Scolarite;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\Niveau\Services\NiveauService;
use App\Modules\Scolarite\Enums\ScolariteType;
use App\Modules\Scolarite\Requests\CreateScolariteRequest;
use App\Modules\Scolarite\Requests\UpdateScolariteRequest;
use App\Modules\Scolarite\Services\ScolariteService;
use Exception;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ScolariteController extends Controller
{
    public function __construct(
        protected ScolariteService $scolariteService,
        protected AnneeAcademiqueService $anneeAcademiqueService,
        protected NiveauService $niveauService
    ) {}

    public function index()
    {
        try {
            $niveaux = $this->niveauService->getAllNiveaux();

            $annee = $this->anneeAcademiqueService->getAnneeActive();

            // Recupere les scolarite de l'annee active (Voir repository)
            $scolarites = $this->scolariteService->getAllScolarites();

            return Inertia::render("scolarite/Index", [
                "scolarites" => $scolarites,
                "niveaux" => $niveaux,
                "annee" => $annee,
                "types" => ScolariteType::cases()
            ]);
        } catch (Exception $e) {
            Log::error("Erreur lors l'afficahge de la vue de scolarite", ["erreur" => $e->getMessage()]);
            return response()->json(["message" => $e->getMessage()]);
        }
    }

    public function store(CreateScolariteRequest $request)
    {
        try {
            $this->scolariteService->createScolarite($request->validated());

            return back()->with('success', 'Scolarité créée avec succès.');
        } catch (ValidationException $e) {
            throw $e;
        } catch (Exception $e) {
            Log::error("Erreur lors la création d'une scolarité", ["erreur" => $e->getMessage()]);
            throw $e;
        }
    }

    public function edit(Scolarite $scolarite)
    {
        try {
            $niveaux = $this->niveauService->getAllNiveaux();

            return Inertia::render("scolarite/Edit", [
                "scolarite" => $scolarite,
                "niveaux" => $niveaux,
                "types" => ScolariteType::cases()
            ]);
        } catch (Exception $e) {
            Log::error("Erreur lors de l'affichage de la vue d'edition d'une scolarité", ["erreur" => $e->getMessage()]);
            return response()->json(["success" => false, "message" => "Erreur lors de l'affichage de la vue d'edition d'une scolarité"]);
        }
    }

    public function update(UpdateScolariteRequest $request, Scolarite $scolarite)
    {
        try {
            $this->scolariteService->updateScolarite($scolarite, $request->validated());

            return to_route('scolarite')->with('success', 'Scolarité modifiée avec succès.');
        } catch (Exception $e) {
            Log::error("Erreur lors de la mise à jour d'une scolarité", ["erreur" => $e->getMessage()]);
            throw $e;
        }
    }

    public function delete(Scolarite $scolarite)
    {
        try {
            $this->scolariteService->deleteScolarite($scolarite);

            return back()->with('success', 'Scolarité supprimée.');
        } catch (Exception $e) {
            Log::error("Erreur lors de la suppression d'une scolarité", ["erreur" => $e->getMessage()]);
            throw $e;
        }
    }
}
