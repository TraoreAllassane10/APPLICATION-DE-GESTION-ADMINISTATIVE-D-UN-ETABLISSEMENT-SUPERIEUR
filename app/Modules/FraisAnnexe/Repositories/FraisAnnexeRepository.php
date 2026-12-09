<?php

namespace App\Modules\FraisAnnexe\Repositories;

use App\Models\FraisConfiguration;
use App\Modules\FraisAnnexe\Enums\TypeFrais;
use Illuminate\Database\Eloquent\Collection;

class FraisAnnexeRepository
{
    /**
     * Frais annexes de toutes les années, de la plus récente à la plus ancienne.
     */
    public function all(): Collection
    {
        return FraisConfiguration::query()
            ->select('frais_configurations.*')
            ->join('annee_universitaires', 'annee_universitaires.id', '=', 'frais_configurations.annee_universitaire_id')
            ->where('frais_configurations.type', TypeFrais::FRAIS_ANNEXE->value)
            ->with('annee:id,libelle,date_debut,date_fin')
            ->orderByDesc('annee_universitaires.date_fin')
            ->orderByDesc('frais_configurations.id')
            ->get();
    }

    public function create(array $data): FraisConfiguration
    {
        return FraisConfiguration::create([
            'type' => TypeFrais::FRAIS_ANNEXE->value,
            'montant' => $data['montant'],
            'annee_universitaire_id' => $data['annee_id'],
        ]);
    }

    public function update(FraisConfiguration $frais, array $data): bool
    {
        return $frais->update([
            'montant' => $data['montant'],
            'annee_universitaire_id' => $data['annee_id'],
        ]);
    }

    public function delete(FraisConfiguration $frais): ?bool
    {
        return $frais->delete();
    }
}
