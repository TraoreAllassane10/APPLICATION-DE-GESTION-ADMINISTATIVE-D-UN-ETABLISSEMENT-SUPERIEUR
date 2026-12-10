<?php

namespace App\Modules\Professeur\Controllers;

use App\Exports\EnseignantExport;
use App\Http\Controllers\Controller;
use App\Models\Cours;
use App\Models\Niveau;
use App\Models\Professeur;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\Cours\Services\CoursService;
use App\Modules\Professeur\Requests\CreateProfesseurRequest;
use App\Modules\Professeur\Requests\UpdateProfesseurRequest;
use App\Modules\Professeur\Resources\ProfesseurResource;
use App\Modules\Professeur\Services\ProfesseurService;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class ProfesseurController extends Controller
{
    public function __construct(
        protected ProfesseurService $professeurService,
        protected AnneeAcademiqueService $anneeAcademiqueService,
        protected CoursService $coursService
    ) {}

    public function index(Request $request)
    {
        try {
            $search = $request->query('search') ?? "";

            $professeurs = ProfesseurResource::collection($this->professeurService->getAllProfesseursPaginate($search));

            return Inertia::render("professeur/Index", [
                "professeurs" => $professeurs,
                "filtre" => $search
            ]);
        } catch (Exception $e) {
            return response()->json(["message" => $e->getMessage()]);
        }
    }

    public function show(Professeur $professeur)
    {
        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        $professeur->load(['anneeAcademiques' => function ($query) use ($anneeActive) {
            $query->where('annee_universitaire_id', $anneeActive->id);
        }])->load(["enseignements" => function ($query) use ($anneeActive) {
            $query->where('annee_universitaire_id', $anneeActive->id);
        }]);

        return Inertia::render("professeur/Show", ["professeur" => $professeur]);
    }

    public function create()
    {
        $professeurs = $this->professeurService->getProfesseurNonEnregistreDabord();
        $cours = Cours::latest()->get();

        return Inertia::render('professeur/Create', [
            "professeurs" => $professeurs,
            "cours" => $cours,

        ]);
    }

    public function store(CreateProfesseurRequest $request)
    {
        try {
            $this->professeurService->createProfesseur($request->validated());

            return to_route('professeur')->with('success', 'Enseignant enregistré avec succès.');
        } catch (ValidationException $e) {
            throw $e;
        } catch (Exception $e) {
            Log::error("Erreur survenue lors de la création de l'enseignant", ["erreur" => $e->getMessage()]);
            throw $e;
        }
    }

    public function edit(Professeur $professeur)
    {
        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        $professeur->load(['anneeAcademiques' => function ($query) use ($anneeActive) {
            $query->where('annee_universitaire_id', $anneeActive->id);
        }])->load(["enseignements" => function ($query) use ($anneeActive) {
            $query->where('annee_universitaire_id', $anneeActive->id);
        }]);

        return Inertia::render("professeur/Edit", [
            "professeur" => $professeur,
        ]);
    }

    public function update(UpdateProfesseurRequest $request, Professeur $professeur)
    {
        try {
            $this->professeurService->updateProfesseur($professeur, $request->validated());

            return to_route('professeur')->with('success', 'Enseignant modifié avec succès.');
        } catch (Exception $e) {
            Log::error("Erreur survenue lors de la modification de l'enseignant", ["erreur" => $e->getMessage()]);
            throw $e;
        }
    }

    public function delete(Professeur $professeur)
    {
        try {
            $this->professeurService->deleteProfesseur($professeur);

            return back()->with('success', 'Enseignant supprimé.');
        } catch (Exception $e) {
            Log::error("Erreur survenue lors de la suppression de l'enseignant", ["erreur" => $e->getMessage()]);
            throw $e;
        }
    }

    public function export()
    {

        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        return Excel::download(new EnseignantExport($anneeActive->id), 'Liste_des_enseignants_' . $anneeActive->libelle . '.xlsx');
    }
}
