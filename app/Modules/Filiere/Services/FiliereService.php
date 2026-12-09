<?php

namespace App\Modules\Filiere\Services;

use App\Models\Filiere;
use App\Modules\Filiere\Repositories\FiliereRepository;

class FiliereService
{
    public function __construct(
        protected FiliereRepository $filiereRepository
    ) {}

    public function getAllFilieres()
    {
        return $this->filiereRepository->all();
    }

    public function createFiliere(array $data)
    {
        $filiere = $this->filiereRepository->create($data);


        // Vider le cache de statistique

        return $filiere;
    }

    public function updateFiliere(Filiere $filiere, array $data)
    {
        $filiereModifiee = $this->filiereRepository->update($filiere, $data);


        return $filiereModifiee;
    }

    public function deleteFiliere(Filiere $filiere)
    {
        $filiereSupprimee = $this->filiereRepository->delete($filiere);


        // Vider le cache de statistique

        return $filiereSupprimee;
    }
}
