<?php

namespace App\Modules\PeriodeAcademique\Services;

use App\Models\PeriodeAcademique;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\PeriodeAcademique\Repositories\PeriodeAcademiqueRepositories;

class PeriodeAcademiqueService
{
    public function __construct(
        protected PeriodeAcademiqueRepositories $periodeAcademiqueRepositories,
        protected AnneeAcademiqueService $anneeAcademiqueService
    ) {}

    public function all()
    {
        $anneActive = $this->anneeAcademiqueService->getAnneeActive();

        // Périodes de l'année de travail de l'utilisateur (sans cache)
        return $this->periodeAcademiqueRepositories->all($anneActive);
    }

    public function create(array $data)
    {
        $anneActive = $this->anneeAcademiqueService->getAnneeActive();

        $data['annee_universitaire_id'] = $anneActive->id;

        $periode = $this->periodeAcademiqueRepositories->create($data);

        return $periode;
    }

    public function update(PeriodeAcademique $periodeModifiee, array $data)
    {
        return $this->periodeAcademiqueRepositories->update($periodeModifiee, $data);
    }

    public function delete(PeriodeAcademique $periode)
    {
        return $this->periodeAcademiqueRepositories->delete($periode);
    }
}
