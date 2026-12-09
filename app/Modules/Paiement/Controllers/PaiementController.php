<?php

namespace App\Modules\Paiement\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Inscription;
use App\Models\Paiement;
use App\Modules\Paiement\Requests\CreatePaiementRequest;
use App\Modules\Paiement\Services\PaiementService;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class PaiementController extends Controller
{
    public function __construct(
        protected PaiementService $paiementService
    ) {}

    public function index(Request $request)
    {

        $data = $this->paiementService->getPaiements($request);

        return Inertia::render('paiement/Index', [
            "total_recette_inscriptions" => $data['total_recette_inscriptions'],
            "total_encaisse" => $data['total_encaisse'],
            "total_reste" => $data['total_reste'],
            "paiements" => $data['paiements']
        ]);
    }

    public function store(CreatePaiementRequest $request, Inscription $inscription)
    {
        try {
            $this->paiementService->createPaiement($inscription->id, $request->validated());

            return back()->with('success', 'Paiement enregistré avec succès.');
        } catch (ValidationException $e) {
            // Erreurs métier (soldé, dépassement du reste) : affichées sous le champ
            throw $e;
        } catch (Exception $e) {
            Log::error('Erreur lors de l\'enregistrement d\'un paiement', ["erreur" => $e->getMessage()]);

            throw ValidationException::withMessages([
                'montant' => "Erreur lors de l'enregistrement du paiement. Veuillez réessayer.",
            ]);
        }
    }

    public function delete(Paiement $paiement)
    {
        try {
            $this->paiementService->deletePaiement($paiement);

            return back()->with('success', 'Paiement supprimé avec succès.');
        } catch (Exception $e) {
            Log::error('Erreur lors de la suppression d\'un paiement', ["erreur" => $e->getMessage()]);

            throw ValidationException::withMessages([
                'paiement' => 'Erreur lors de la suppression du paiement. Veuillez réessayer.',
            ]);
        }
    }

    public function recu(Paiement $paiement)
    {
        try {
            $pdf = $this->paiementService->getRecuPaiement($paiement);

            return $pdf->stream("reçu_{$paiement->inscription->etudiant->nom}_{$paiement->inscription->etudiant->prenom}_{$paiement->date}.pdf");
        } catch (Exception $e) {
            Log::error('Erreur lors de la génération d\' reçu de paiement', ["erreur" => $e->getMessage()]);
        }
    }

    public function exportPaiements(Request $request)
    {
        $periode = $request->query('periode');

        return $this->paiementService->exportPaiements($periode);
    }

    // Recapitulatif des paiements d'un etudiant
    public function recapitulatifPaiement(Inscription $inscription)
    {
        try {
            $pdf = $this->paiementService->getRecapPaiements($inscription);

            return $pdf->stream("paiments_{$inscription->etudiant->nom}_{$inscription->etudiant->prenom}.pdf");
        } catch (Exception $e) {
            Log::error('Erreur lors de la génération d\'un recap de paiement', ["erreur" => $e->getMessage()]);
        }
    }
}
