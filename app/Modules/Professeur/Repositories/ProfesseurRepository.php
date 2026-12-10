<?php

namespace App\Modules\Professeur\Repositories;

use App\Enums\RoleUser;
use App\Models\Professeur;
use App\Models\User;
use App\Modules\AnneeAcademique\Repositories\AnneeAcademiqueRepository;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class ProfesseurRepository
{
    public function __construct(
        protected AnneeAcademiqueRepository $anneeAcademiqueRepository
    ) {}
    public function all()
    {
        $anneeActive = $this->anneeAcademiqueRepository->anneeActive();

        $professeurs = Professeur::whereHas("anneeAcademiques", function ($query) use ($anneeActive) {
            $query->where("annee_universitaire_id", $anneeActive->id);
        })->with(["anneeAcademiques" => function ($query) use ($anneeActive) {
            $query->where("annee_universitaire_id", $anneeActive->id);
        }])
            ->latest()->get();

        return $professeurs;
    }

    public function paginate(string $search)
    {
        $anneeActive = $this->anneeAcademiqueRepository->anneeActive();

        $professeurs = Professeur::whereHas("anneeAcademiques", function ($query) use ($anneeActive) {
            $query->where("annee_universitaire_id", $anneeActive->id);
        })->with(["anneeAcademiques" => function ($query) use ($anneeActive) {
            $query->where("annee_universitaire_id", $anneeActive->id);
        }]);

        $professeurs->when($search, function ($q) use ($search) {
            $q->where('nom_prenom', 'like', '%' . $search . '%');
        });

        return $professeurs->latest()->paginate(10);
    }

    public function find(Professeur $professeur)
    {
        return $professeur->anneeAcademiques()->first();
    }

    public function findByUserId(string $userId)
    {
        return Professeur::where("user_id", $userId)
            ->first();
    }

    public function create(array $data)
    {
        // Option 1 : Nouvel enseignant
        // Option 2 : Enseignant existant

        return DB::transaction(function () use ($data) {
            $anneeActive = $this->anneeAcademiqueRepository->anneeActive();

            if ((int) $data['option'] === 2) {
                $professeur = Professeur::findOrFail($data['professeur_id']);

                // Un enseignant ne s'enregistre qu'une fois par année
                if ($professeur->anneeAcademiques()->where('annee_universitaire_id', $anneeActive->id)->exists()) {
                    throw ValidationException::withMessages([
                        'professeur_id' => "Cet enseignant est déjà enregistré pour l'année {$anneeActive->libelle}.",
                    ]);
                }
            } else {
                $professeur = Professeur::create($data);
            }

            $this->EnregistrerInformationDeLaFonction($professeur, $data);

            $this->attribuerCompte($professeur, $data);

            return $professeur;
        });
    }

    /**
     * Un professeur n'a qu'un seul compte, conservé d'une année à l'autre.
     * - enseignant existant déjà lié à un compte : on réutilise ce compte ; email et mot de passe
     *   ne sont remplacés que s'ils sont saisis (laissés vides : identifiants actuels conservés) ;
     * - sinon : création d'un compte avec le rôle Professeur (email et mot de passe obligatoires).
     */
    private function attribuerCompte(Professeur $professeur, array $data): User
    {
        $user = $professeur->user;
        $email = $data['email'] ?? null;
        $motDePasse = $data['password'] ?? null;

        if ($user) {
            $modifications = ['name' => $professeur->nom_prenom];

            if ($email) {
                $modifications['email'] = $email;
            }

            if ($motDePasse) {
                $modifications['password'] = Hash::make($motDePasse);
            }

            $user->update($modifications);
        } else {
            if (! $email || ! $motDePasse) {
                throw ValidationException::withMessages(array_filter([
                    'email' => $email ? null : "Cet enseignant n'a pas de compte : renseignez un email.",
                    'password' => $motDePasse ? null : "Cet enseignant n'a pas de compte : renseignez un mot de passe.",
                ]));
            }

            $user = User::create([
                'name' => $professeur->nom_prenom,
                'email' => $email,
                'password' => Hash::make($motDePasse),
            ]);

            $professeur->update([
                'user_id' => $user->id,
            ]);
        }

        // L'email de la fiche suit celui du compte
        if ($email && $professeur->email !== $email) {
            $professeur->update(['email' => $email]);
        }

        if (! $user->hasRole(RoleUser::PROFESSEUR->value)) {
            $user->assignRole(RoleUser::PROFESSEUR->value);
        }

        return $user;
    }

    public function update(Professeur $professeur, array $data)
    {
        $anneeActive = $this->anneeAcademiqueRepository->anneeActive();

        return DB::transaction(function () use ($professeur, $data, $anneeActive) {
            $professeur->update($data);

            $professeur->anneeAcademiques()->updateExistingPivot($anneeActive->id, $this->informationsFonction($data));

            // Le nom affiché du compte suit celui de la fiche
            $professeur->user?->update(['name' => $professeur->nom_prenom]);

            return $professeur;
        });
    }

    /** Données de la fonction pour l'année (pivot annee_professeurs) ; les champs facultatifs valent null s'ils sont absents. */
    private function informationsFonction(array $data): array
    {
        return [
            "diplome" => $data['diplome'],
            "grade" => $data['grade'],
            "statut" => $data['statut'],
            "annee_prise_fonction" => $data['annee_prise_fonction'],
            "formation_continue" => $data['formation_continue'] ?? null,
            "nombre_heure_cours_prevue" => $data['nombre_heure_cours_prevue'] ?? null,
            "nombre_heure_cours_realise" => $data['nombre_heure_cours_realise'] ?? null,
        ];
    }

    public function delete(Professeur $professeur)
    {
        $anneeActive = $this->anneeAcademiqueRepository->anneeActive();

        return DB::transaction(function () use ($professeur, $anneeActive) {
            // Supprimer les données de l'enseignant durant l'année active
            $professeur->anneeAcademiques()->detach($anneeActive->id);

            // Supprimer l'enseignant s'il n'existe plus dans aucune des années,
            // ainsi que son compte (sinon il resterait actif avec le rôle Professeur)
            if ($professeur->anneeAcademiques()->count() == 0) {
                $user = $professeur->user;

                $professeur->delete();

                if ($user) {
                    // Rôles chargés avant la suppression pour qu'ils figurent dans l'audit (UserObserver)
                    $user->loadMissing('roles');
                    $user->delete();
                }
            }

            return $professeur;
        });
    }

    public function professeurNonEnregistreDabord()
    {
        $anneeActive = $this->anneeAcademiqueRepository->anneeActive();

        $professeurs = Professeur::whereDoesntHave("anneeAcademiques", function ($query) use ($anneeActive) {
            $query->where("annee_universitaire_id", $anneeActive->id);
        })->latest()->get();

        return $professeurs;
    }
    public function EnregistrerInformationDeLaFonction($professeur, array $data)
    {
        $anneeActive = $this->anneeAcademiqueRepository->anneeActive();

        $anneeActive->professeurs()->attach($professeur->id, $this->informationsFonction($data));
    }
}
