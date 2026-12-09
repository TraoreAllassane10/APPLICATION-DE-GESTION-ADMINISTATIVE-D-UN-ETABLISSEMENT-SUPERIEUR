<?php

namespace App\Modules\AnneeAcademique\controllers;

use App\Http\Controllers\Controller;
use App\Models\AnneeUniversitaire;
use App\Modules\AnneeAcademique\Requests\CreateAnneeScolaireRequest;
use App\Modules\AnneeAcademique\Requests\UpdateAnneeScolaireRequest;
use App\Modules\AnneeAcademique\Resources\AnneeScolaireResource;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use Carbon\Carbon;
use Exception;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AnneeAcademiqueController extends Controller
{
    public function __construct(
        protected AnneeAcademiqueService $anneeAcademiqueService
    ) {}

    public function index()
    {
        $annees = AnneeScolaireResource::collection($this->anneeAcademiqueService->allAvecNombreInscrits());

        return Inertia::render("annee/Index", [
            "annees" => $annees
        ]);
    }

    public function store(CreateAnneeScolaireRequest $request)
    {
        try {
            $this->anneeAcademiqueService->create($request->validated());

            return to_route('annee')->with('success', 'Année académique créée avec succès.');
        } catch (Exception $e) {
            Log::error('Erreur lors de la création d\'une année', ["erreur" => $e->getMessage()]);
            throw $e;
        }
    }

    public function edit(AnneeUniversitaire $annee)
    {
        return Inertia::render("annee/Edit", [
            // Pouvoir recuperer les dates sous format 'Y-m-d' pour mes inputs coté frontend
            "annee" => [
                "id" => $annee->id,
                "libelle" => $annee->libelle,
                "date_debut" => Carbon::parse($annee->date_debut)->format('Y-m-d'),
                "date_fin" => Carbon::parse($annee->date_fin)->format('Y-m-d'),
            ]
        ]);
    }

    public function update(UpdateAnneeScolaireRequest $request, AnneeUniversitaire $annee)
    {
        try {
            $this->anneeAcademiqueService->update($annee, $request->validated());

            return to_route('annee')->with('success', 'Année académique modifiée avec succès.');
        } catch (Exception $e) {
            Log::error('Erreur lors de la modification d\'une année', ["erreur" => $e->getMessage()]);
            throw $e;
        }
    }

    public function delete(AnneeUniversitaire $annee)
    {
        try {
            $this->anneeAcademiqueService->delete($annee);

            return back()->with('success', 'Année académique supprimée.');
        } catch (ValidationException $e) {
            // Erreur métier (année avec inscrits) : renvoyée telle quelle au formulaire
            throw $e;
        } catch (Exception $e) {
            Log::error('Erreur lors de la suppression d\'une année', ["erreur" => $e->getMessage()]);
            throw $e;
        }
    }

    public function editAnneeActive()
    {
        $data = $this->anneeAcademiqueService->editAnneeActive();

        return Inertia::render("annee/AnneeAcademiqueActive", [
            "anneeActive" => $data[0],
            "annees" => $data[1]
        ]);
    }

    public function changeAnneeActive(AnneeUniversitaire $annee)
    {
        try {
            $this->anneeAcademiqueService->changeAnneeActive($annee);

            return to_route('dashboard')->with('success', "Année de travail changée : {$annee->libelle}.");
        } catch (Exception $e) {
            Log::error('Erreur lors du changement de l\'annee', ["erreur" => $e->getMessage()]);
            throw $e;
        }
    }
}
