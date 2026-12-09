<?php

namespace App\Modules\Filiere\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Filiere;
use App\Modules\Filiere\Requests\CreateFiliereRequest;
use App\Modules\Filiere\Requests\UpdateFiliereRequest;
use App\Modules\Filiere\Resources\FiliereResource;
use App\Modules\Filiere\Services\FiliereService;
use Exception;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class FiliereController extends Controller
{
    public function __construct(
        protected FiliereService $filiereService
    ) {}

    public function index()
    {
        try {
            $filieres = FiliereResource::collection($this->filiereService->getAllFilieres());
            return Inertia::render("filiere/Index", [
                "filieres" => $filieres
            ]);
        } catch (Exception $e) {
            return response()->json(["message" => $e->getMessage()]);
        }
    }

    public function store(CreateFiliereRequest $request)
    {
        try {
            $this->filiereService->createFiliere($request->validated());

            return back()->with('success', 'Filière créée avec succès.');
        } catch (Exception $e) {
            Log::error("Erreur lors de la création d'une filière", ['erreur' => $e->getMessage()]);
            throw $e;
        }
    }

    public function edit(Filiere $filiere)
    {
        return Inertia::render("filiere/Edit", [
            "filiere" => $filiere
        ]);
    }

    public function update(UpdateFiliereRequest $request, Filiere $filiere)
    {
        try {
            $this->filiereService->updateFiliere($filiere, $request->validated());

            return to_route('filiere')->with('success', 'Filière modifiée avec succès.');
        } catch (Exception $e) {
            Log::error("Erreur lors de la modification d'une filière", ['erreur' => $e->getMessage()]);
            throw $e;
        }
    }

    public function delete(Filiere $filiere)
    {
        try {
            $this->filiereService->deleteFiliere($filiere);

            return back()->with('success', 'Filière supprimée.');
        } catch (Exception $e) {
            Log::error("Erreur lors de la suppression d'une filière", ['erreur' => $e->getMessage()]);
            throw $e;
        }
    }
}
