<?php

namespace App\Modules\Inscription\Controllers;

use App\Http\Controllers\Controller;
use App\Models\AnneeUniversitaire;
use App\Models\Inscription;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\Inscription\Requests\CreateInscriptionRequest;
use App\Modules\Inscription\Requests\UpdateInscriptionRequest;
use App\Modules\Inscription\services\InscriptionService;
use App\Modules\Niveau\Services\NiveauService;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;


class InscriptionController extends Controller
{
    public function __construct(
        protected InscriptionService $inscriptionService,
        protected AnneeAcademiqueService $anneeAcademiqueService,
        protected NiveauService $niveauService
    ) {}

    public function index(Request $request)
    {
        try {
            $response = $this->inscriptionService->all($request);

            return Inertia::render('inscription/Index', [
                "niveaux" => $response['niveaux'],
                "inscriptions" => $response['inscriptions'],
                "stats" => $response['stats'],
                'filters' => $request->only(['search', 'genre', 'statut', 'niveau'])
            ]);
        } catch (Exception $e) {
            Log::error('Erreur lors de la generation de la vue d\'affichage des inscrits', ["erreur" => $e->getMessage()]);
        }
    }

    public function create(Request $request)
    {
        try {
            // Les étudiants ne sont pas chargés à l'ouverture de la page : la liste n'est
            // calculée que lors d'une recherche (rechargement partiel "only: ['etudiants']").
            $etudiants = Inertia::optional(
                fn () => $this->inscriptionService->rechercherEtudiantsNonInscrits((string) $request->query('recherche', ''))
            );

            $niveaux = $this->niveauService->getAllNiveaux();

            // La recuperation de l'annee active MAIS en collection
            $user = Auth::user();
            $annees = AnneeUniversitaire::where("id", $user->annee_active)->get();

            // Étudiant présélectionné depuis son dossier (/inscriptions/create?etudiant=IP)
            $etudiantSelectionne = $request->filled('etudiant')
                ? $this->inscriptionService->trouverEtudiantNonInscrit((string) $request->query('etudiant'))
                : null;

            return Inertia::render('inscription/Create', [
                "etudiants" => $etudiants,
                "etudiantSelectionne" => $etudiantSelectionne,
                "niveaux" => $niveaux,
                "annees" => $annees
            ]);
        } catch (Exception $e) {
            Log::error('Erreur lors de la recuperation du formulaire de creation d\'inscription', ["erreur" => $e->getMessage()]);
        }
    }

    public function store(CreateInscriptionRequest $request)
    {

        try {
            $data = $request->validated();

            // Creation d'une inscription
            $inscription = $this->inscriptionService->create($data);

            return response()->json([
                "success" => true,
                "message" => "{$inscription->etudiant->nom} {$inscription->etudiant->prenom} inscrit avec succès"
            ]);
        } catch (ValidationException $e) {
            // Erreurs métier : 422 avec { message, errors } (lu par useInscription)
            throw $e;
        } catch (Exception $e) {
            Log::error('Erreur lors de la creation d\'une inscription', ["erreur" => $e->getMessage()]);
            return response()->json(["success" => false, "message" => "Erreur lors de la création de l'inscription"], 500);
        }
    }

    public function show(string $inscription)
    {
        $inscriptionData = $this->inscriptionService->find($inscription);

        return Inertia::render('inscription/Show', [
            "inscription" => $inscriptionData
        ]);
    }

    public function edit(Inscription $inscription)
    {
        $niveaux = $this->niveauService->getAllNiveaux();

        // La recuperation de l'annee active MAIS en collection
        $user = Auth::user();
        $annees = AnneeUniversitaire::where("id", $user->annee_active)->get();

        return Inertia::render('inscription/Edit', [
            'inscription' => $inscription,
            "niveaux" => $niveaux,
            "annees" => $annees
        ]);
    }

    public function update(UpdateInscriptionRequest $request, Inscription $inscription)
    {
        try {
            $data = $request->validated();

            // Modification d'une inscription
            $this->inscriptionService->update($inscription, $data);

            return response()->json([
                "success" => true,
                "message" => "L'inscription a été mise à jour"
            ]);
        } catch (ValidationException $e) {
            // Erreurs métier : 422 avec { message, errors } (lu par useInscription)
            throw $e;
        } catch (Exception $e) {
            Log::error('Erreur lors de la modification d\'une inscription', ["erreur" => $e->getMessage()]);
            return response()->json(["success" => false, "message" => "Erreur lors de la modification de l'inscription"], 500);
        }
    }

    public function delete(Inscription $inscription)
    {
        try {
            $this->inscriptionService->delete($inscription);

            return response()->json([
                "success" => true,
                "message" => "Inscription supprimée avec succès"
            ]);
        } catch (Exception $e) {
            Log::error('Erreur lors de la suppression d\'une inscription', ["erreur" => $e->getMessage()]);

            return response()->json([
                "success" => false,
                "message" => "Erreur survenue au niveau du serveur"
            ]);
        }
    }
}
