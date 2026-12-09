<?php

namespace App\Modules\FraisAnnexe\Services;

use App\Models\AnneeUniversitaire;
use App\Models\FraisConfiguration;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\FraisAnnexe\Enums\TypeFrais;
use App\Modules\FraisAnnexe\Repositories\FraisAnnexeRepository;

/**
 * Frais annexes : un montant par année, ajouté au total de chaque nouvelle inscription.
 * Les montants sont historisés dans l'inscription : une modification ici ne touche
 * que les inscriptions créées ensuite.
 */
class FraisAnnexeService
{
    public function __construct(
        protected FraisAnnexeRepository $fraisAnnexeRepository,
        protected AnneeAcademiqueService $anneeAcademiqueService
    ) {}

    public function getDonneesIndex(): array
    {
        return [
            'frais' => $this->fraisAnnexeRepository->all(),
            'annees' => AnneeUniversitaire::orderByDesc('date_fin')->get(['id', 'libelle']),
            'anneeTravailId' => $this->anneeAcademiqueService->getAnneeActive()?->id,
        ];
    }

    public function create(array $data): FraisConfiguration
    {
        return $this->fraisAnnexeRepository->create($data);
    }

    public function update(FraisConfiguration $frais, array $data): bool
    {
        return $this->fraisAnnexeRepository->update($frais, $data);
    }

    public function delete(FraisConfiguration $frais): ?bool
    {
        return $this->fraisAnnexeRepository->delete($frais);
    }

    /**
     * Seules les lignes de type frais annexe sont gérées par cet écran.
     */
    public function estFraisAnnexe(FraisConfiguration $frais): bool
    {
        return $frais->type === TypeFrais::FRAIS_ANNEXE->value;
    }
}
