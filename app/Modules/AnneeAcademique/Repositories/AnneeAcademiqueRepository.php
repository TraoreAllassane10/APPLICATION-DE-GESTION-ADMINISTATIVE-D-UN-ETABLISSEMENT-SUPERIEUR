<?php

namespace App\Modules\AnneeAcademique\Repositories;

use App\Models\AnneeUniversitaire;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;


class AnneeAcademiqueRepository
{
    public function allAvecNombreInscrits()
    {
        return AnneeUniversitaire::withCount("inscriptions")->orderByDesc("date_fin")->get();
    }

    public function create(array $data)
    {
        return AnneeUniversitaire::create([
            "libelle" => $data["libelle"],
            "date_debut" => Carbon::parse($data["date_debut"])->format('Y-m-d'),
            "date_fin" => Carbon::parse($data["date_fin"])->format('Y-m-d'),
        ]);
    }

    public function update(AnneeUniversitaire $annee, array $data)
    {
        return  $annee->update([
            "libelle" => $data["libelle"],
            "date_debut" => Carbon::parse($data["date_debut"])->format('Y-m-d'),
            "date_fin" => Carbon::parse($data["date_fin"])->format('Y-m-d'),
        ]);
    }

    public function delete(AnneeUniversitaire $annee)
    {
        return $annee->delete();
    }

    // Année la plus récente (date de fin décroissante), null si aucune année
    public function derniereAnnee(): ?AnneeUniversitaire
    {
        return AnneeUniversitaire::orderByDesc("date_fin")->first();
    }

    public function anneeActive()
    {
        $user = Auth::user();

        if (!$user) {
            return null;
        }

        // Sans année de travail : on positionne l'utilisateur sur l'année la plus récente (même ordre que la liste des années).
        // nullsafe : aucune année en base (installation vierge) ne doit pas faire planter toutes les pages
        if ($user->annee_active === null) {
            $derniereAnneeId = $this->derniereAnnee()?->id;

            if ($derniereAnneeId) {
                $user->update([
                    "annee_active" => $derniereAnneeId
                ]);
            }
        }

        return $user->annee_active
            ? AnneeUniversitaire::where("id", $user->annee_active)->first()
            : null;
    }
}
