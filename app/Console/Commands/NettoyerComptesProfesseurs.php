<?php

namespace App\Console\Commands;

use App\Enums\RoleUser;
use App\Models\Professeur;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Supprime les comptes orphelins du rôle Professeur : comptes dont aucune fiche professeur ne référence l'id.
 * Ils proviennent de professeurs supprimés (le compte n'était pas supprimé) ou de réinscriptions
 * d'un enseignant existant (un nouveau compte remplaçait l'ancien).
 *
 * Idempotente : la relancer ne supprime plus rien. Les comptes ayant aussi un autre rôle sont conservés.
 * ⚠️ Faire une sauvegarde de la base avant de l'exécuter sans --dry-run.
 */
class NettoyerComptesProfesseurs extends Command
{
    protected $signature = 'professeurs:nettoyer-comptes
                            {--dry-run : Lister les comptes concernés sans rien supprimer}';

    protected $description = 'Supprime les comptes Professeur qui ne sont liés à aucune fiche professeur';

    public function handle(): int
    {
        $simulation = (bool) $this->option('dry-run');

        $orphelins = User::role(RoleUser::PROFESSEUR->value)
            ->with('roles')
            ->whereNotIn('id', Professeur::whereNotNull('user_id')->select('user_id'))
            ->orderBy('id')
            ->get()
            // Un compte qui porte aussi un autre rôle n'est pas un simple compte professeur : on n'y touche pas
            ->filter(fn (User $user) => $user->roles->count() === 1)
            ->values();

        if ($orphelins->isEmpty()) {
            $this->info('Aucun compte Professeur orphelin.');

            return self::SUCCESS;
        }

        $this->table(
            ['id', 'Nom', 'Email', 'Créé le'],
            $orphelins->map(fn (User $user) => [$user->id, $user->name, $user->email, $user->created_at?->format('d/m/Y')])->all()
        );

        if ($simulation) {
            $this->info("Simulation (--dry-run) : {$orphelins->count()} compte(s) seraient supprimé(s).");

            return self::SUCCESS;
        }

        DB::transaction(function () use ($orphelins) {
            foreach ($orphelins as $user) {
                $user->delete();
            }
        });

        $this->info("{$orphelins->count()} compte(s) Professeur orphelin(s) supprimé(s).");

        return self::SUCCESS;
    }
}
