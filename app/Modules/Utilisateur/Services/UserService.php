<?php

namespace App\Modules\Utilisateur\Services;

use App\Models\AnneeUniversitaire;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UserService
{
    public function getAdmins()
    {
        return User::role('Administrateur')->get();
    }

    public function getInspecteursPedagogique()
    {
        return User::role('Inspecteur pedagogique')->get();
    }

    public function getAllUtilisateurs()
    {
        return User::with('professeur:id,user_id,nom_prenom')?->latest()->get();
    }

    /**
     * Crée un compte et lui attribue son rôle dans une seule transaction.
     */
    public function createUtilisateur(array $data): User
    {
        return DB::transaction(function () use ($data) {
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
                // Année la plus récente ; null si aucune année (le middleware annee.requise prendra le relais)
                'annee_active' => AnneeUniversitaire::orderByDesc('date_fin')->value('id'),
            ]);

            $user->assignRole($data['role']);

            return $user;
        });
    }

    /**
     * Supprime un compte (module réservé à l'Administrateur, middleware `administrateur`).
     * - on ne peut pas supprimer son propre compte (422) ;
     * - le compte d'un professeur existant se supprime depuis « Professeurs » (422).
     */
    public function deleteUtilisateur(User $utilisateur, User $auteur): void
    {
        if ($utilisateur->is($auteur)) {
            throw ValidationException::withMessages([
                'utilisateur' => 'Vous ne pouvez pas supprimer votre propre compte.',
            ]);
        }

        $professeur = $utilisateur->professeur()->first();

        if ($professeur) {
            throw ValidationException::withMessages([
                'utilisateur' => "Ce compte appartient au professeur {$professeur->nom_prenom} : supprimez d'abord le professeur depuis « Professeurs ».",
            ]);
        }

        $utilisateur->delete();
    }
}
