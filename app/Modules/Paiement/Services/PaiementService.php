<?php

namespace App\Modules\Paiement\Services;

use App\Exports\PaiementExport;
use App\Models\Inscription;
use App\Models\Paiement;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\Inscription\repositories\InscriptionRepository;
use App\Modules\Inscription\services\InscriptionService;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Maatwebsite\Excel\Facades\Excel;

class PaiementService
{
    public function __construct(
        protected InscriptionService $inscriptionService,
        protected AnneeAcademiqueService $anneeAcademiqueService,
        protected InscriptionRepository $inscriptionRepository
    ) {}

    public function getPaiements($request)
    {
        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        $totalRecetteInscriptions = (int) $this->inscriptionRepository->totalRecetteAnneeActive($anneeActive->id);
        $totalEncaisse = (int) $this->inscriptionRepository->totalEncaisseAnneActive($anneeActive->id);
        $totalReste = $totalRecetteInscriptions - $totalEncaisse;


        $query = Paiement::query()->whereHas('inscription', function ($inscription) use ($anneeActive) {
            $inscription->where('annee_universitaire_id', $anneeActive->id);
        })->with('inscription');

        $query->when($request->periode, function ($q) use ($request) {
            if ($request->periode == 'Hebdomadaire') {
                $q->whereBetween('date_paiement', [
                    now()->startOfWeek(),
                    now()->endOfWeek()
                ]);
            } else if ($request->periode == 'Mensuel') {
                $q->whereMonth('date_paiement', now()->month)
                    ->whereYear('date_paiement', now()->year);
            }
        });

        $paiements = $query
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return [
            "total_recette_inscriptions" => $totalRecetteInscriptions,
            "total_encaisse" => $totalEncaisse,
            "total_reste" => $totalReste,
            "paiements" => $paiements
        ];
    }

    public function exportPaiements(string $periode)
    {

        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        return Excel::download(new PaiementExport($anneeActive->id, $periode), 'Recap_des_paiements_' . $periode . '.xlsx');
    }

    /**
     * Enregistre un paiement sur une inscription.
     *
     * Le reste à payer est recalculé sous verrou (lockForUpdate) dans une transaction :
     * deux encaissements simultanés ne peuvent pas dépasser le montant total.
     *
     * @throws ValidationException si l'inscription est soldée ou si le montant dépasse le reste
     */
    public function createPaiement(int $inscriptionId, array $data): Paiement
    {
        return DB::transaction(function () use ($inscriptionId, $data) {
            // Verrou sur la ligne de l'inscription jusqu'à la fin de la transaction
            $inscription = Inscription::whereKey($inscriptionId)->lockForUpdate()->firstOrFail();

            $totalPaye = (int) Paiement::where('inscription_id', $inscription->id)->sum('montant');
            $reste = (int) $inscription->montant_total - $totalPaye;

            if ($reste <= 0) {
                throw ValidationException::withMessages([
                    'montant' => "Cette inscription est déjà soldée : aucun paiement supplémentaire n'est possible.",
                ]);
            }

            if ((int) $data['montant'] > $reste) {
                throw ValidationException::withMessages([
                    'montant' => 'Le montant saisi (' . $this->formatFcfa((int) $data['montant']) . ') dépasse le reste à payer (' . $this->formatFcfa($reste) . ').',
                ]);
            }

            return $inscription->paiements()->create([
                "reference" => $data['reference'],
                "date_paiement" => Carbon::parse($data['date_paiement']),
                "methode_paiement" => Str::upper($data['methode_paiement']),
                "montant" => (int) $data['montant'],
                "receveur_id" => Auth::user()->id,
                "nom_receveur" => Auth::user()->name
            ]);
        });
    }

    /**
     * Supprime un paiement (Administrateur ou Comptable, contrôlé par la route).
     * L'observer PaiementObserver trace la suppression dans l'historique.
     */
    public function deletePaiement(Paiement $paiement): void
    {
        DB::transaction(function () use ($paiement) {
            // Verrou sur l'inscription pour ne pas croiser un encaissement en cours
            Inscription::whereKey($paiement->inscription_id)->lockForUpdate()->first();

            $paiement->delete();
        });
    }

    private function formatFcfa(int $montant): string
    {
        return number_format($montant, 0, ',', ' ') . ' FCFA';
    }

    public function getRecuPaiement(Paiement $paiement)
    {
        $paiement->load(
            "inscription",
            "receveur"
        );

        // Total jusqu'à ce paiement
        $totalPaye = Paiement::where("inscription_id", $paiement->inscription_id)
            ->where("id", "<=", $paiement->id)
            ->sum("montant");

        $montantTotalScolarite = $paiement->inscription->montant_total;

        $restePaye = $montantTotalScolarite - $totalPaye;

        // Exporte le reçu
        return Pdf::loadView("pdf.recu_paiement", [
            "paiement" => $paiement,
            "reste" => $restePaye
        ]);
    }

    public function getRecapPaiements(Inscription $inscription)
    {
        $inscription->load('paiements');

        return Pdf::loadView('pdf.recap_paiements', [
            "etudiant" => $inscription->etudiant,
            "niveaux" => $inscription->niveaux,
            "paiements" => $inscription->paiements,
            'annee' => $inscription->annee
        ]);
    }
}
