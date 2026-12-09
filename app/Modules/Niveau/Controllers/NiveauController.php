<?php

namespace App\Modules\Niveau\Controllers;

use App\Exports\ListeClasseExport;
use App\Http\Controllers\Controller;
use App\Models\Filiere;
use App\Models\Niveau;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\Filiere\Resources\FiliereResource;
use App\Modules\Filiere\Services\FiliereService;
use App\Modules\Niveau\Requests\CreateNiveauRequest;
use App\Modules\Niveau\Requests\UpdateNiveauRequest;
use App\Modules\Niveau\Resources\NiveauResource;
use App\Modules\Niveau\Services\NiveauService;
use Exception;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class NiveauController extends Controller
{
    public function __construct(
        protected NiveauService $niveauService,
        protected FiliereService $filiereService,
        protected AnneeAcademiqueService $anneeAcademiqueService
    ) {}

    public function index()
    {
        try {
            $niveaux = NiveauResource::collection($this->niveauService->getAllNiveaux());
            $filieres = $this->filiereService->getAllFilieres();

            return Inertia::render("niveau/Index", [
                "niveaux" => $niveaux,
                "filieres" => FiliereResource::collection($filieres)
            ]);
        } catch (Exception $e) {
            return response()->json(["message" => $e->getMessage()]);
        }
    }

    public function store(CreateNiveauRequest $request)
    {
        try {
            $this->niveauService->createNiveau($request->validated());

            return back()->with('success', 'Niveau créé avec succès.');
        } catch (Exception $e) {
            Log::error("Erreur lors de la création d'un niveau", ['erreur' => $e->getMessage()]);
            throw $e;
        }
    }

    public function edit(Niveau $niveau)
    {
        return Inertia::render("niveau/Edit", [
            "niveau" => $niveau,
            "filieres" => FiliereResource::collection(Filiere::latest()->get())
        ]);
    }

    public function update(UpdateNiveauRequest $request, Niveau $niveau)
    {
        try {
            $this->niveauService->updateNiveau($niveau, $request->validated());

            return to_route('niveau')->with('success', 'Niveau modifié avec succès.');
        } catch (Exception $e) {
            Log::error("Erreur lors de la modification d'un niveau", ['erreur' => $e->getMessage()]);
            throw $e;
        }
    }

    public function delete(Niveau $niveau)
    {
        try {
            $this->niveauService->deleteNiveau($niveau);

            return back()->with('success', 'Niveau supprimé.');
        } catch (Exception $e) {
            Log::error("Erreur lors de la suppression d'un niveau", ['erreur' => $e->getMessage()]);
            throw $e;
        }
    }

    public function listeDeClasse(string $niveauId)
    {

        $niveau = $this->niveauService->getNiveau($niveauId);

        $listeDesEtudiants = $this->niveauService->getListeDeClasse($niveauId);

        return Inertia::render('niveau/ListeDeClasse', [
            "liste" => $listeDesEtudiants,
            "niveau" => $niveau
        ]);
    }

    public function downloadListeDeClase(string $niveauId)
    {
        return $this->niveauService->getListeDeClasseEnPdf($niveauId);
    }

    public function exportListeDeClasseExcel(string $niveauId)
    {
        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        return Excel::download(new ListeClasseExport($niveauId, $anneeActive->id), 'Liste_de_classe.xlsx');
    }
}
