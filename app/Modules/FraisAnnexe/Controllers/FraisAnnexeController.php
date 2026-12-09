<?php

namespace App\Modules\FraisAnnexe\Controllers;

use App\Http\Controllers\Controller;
use App\Models\FraisConfiguration;
use App\Modules\FraisAnnexe\Requests\CreateFraisAnnexeRequest;
use App\Modules\FraisAnnexe\Requests\UpdateFraisAnnexeRequest;
use App\Modules\FraisAnnexe\Services\FraisAnnexeService;
use Exception;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class FraisAnnexeController extends Controller
{
    public function __construct(
        protected FraisAnnexeService $fraisAnnexeService
    ) {}

    public function index()
    {
        $donnees = $this->fraisAnnexeService->getDonneesIndex();

        return Inertia::render('fraisAnnexe/Index', [
            'frais' => $donnees['frais'],
            'annees' => $donnees['annees'],
            'anneeTravailId' => $donnees['anneeTravailId'],
        ]);
    }

    public function store(CreateFraisAnnexeRequest $request)
    {
        try {
            $this->fraisAnnexeService->create($request->validated());

            return back()->with('success', 'Frais annexes enregistrés avec succès.');
        } catch (Exception $e) {
            Log::error('Erreur lors de la création des frais annexes', ['erreur' => $e->getMessage()]);
            throw $e;
        }
    }

    public function update(UpdateFraisAnnexeRequest $request, FraisConfiguration $frais)
    {
        abort_unless($this->fraisAnnexeService->estFraisAnnexe($frais), 404);

        try {
            $this->fraisAnnexeService->update($frais, $request->validated());

            return back()->with('success', 'Frais annexes modifiés avec succès.');
        } catch (Exception $e) {
            Log::error('Erreur lors de la modification des frais annexes', ['erreur' => $e->getMessage()]);
            throw $e;
        }
    }

    public function delete(FraisConfiguration $frais)
    {
        abort_unless($this->fraisAnnexeService->estFraisAnnexe($frais), 404);

        try {
            $this->fraisAnnexeService->delete($frais);

            return back()->with('success', 'Frais annexes supprimés.');
        } catch (Exception $e) {
            Log::error('Erreur lors de la suppression des frais annexes', ['erreur' => $e->getMessage()]);
            throw $e;
        }
    }
}
