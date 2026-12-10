<?php

namespace App\Modules\Utilisateur\Observers;

use App\Enums\TypeAction;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Support\Facades\Auth;

// Audit des comptes utilisateurs : création et suppression faites par un utilisateur connecté.
// Les modifications (année de travail, jeton de session, profil…) ne sont pas tracées : trop fréquentes et sans enjeu.
// Une inscription publique (sans utilisateur connecté) n'est pas tracée : activity_logs.user_name est obligatoire.
class UserObserver
{
    public function created(User $user): void
    {
        if (! Auth::check()) {
            return;
        }

        ActivityLog::create([
            'user_id' => Auth::id(),
            'user_name' => Auth::user()?->name ?? 'Système',
            'action' => TypeAction::CREATION->value,
            'entite_type' => 'Utilisateur',
            'entite_id' => (string) $user->id,
            'nouvelle_valeur' => $this->valeursTracees($user),
        ]);
    }

    public function deleted(User $user): void
    {
        if (! Auth::check()) {
            return;
        }

        ActivityLog::create([
            'user_id' => Auth::id(),
            'user_name' => Auth::user()?->name ?? 'Système',
            'action' => TypeAction::SUPPRESSION->value,
            'entite_type' => 'Utilisateur',
            'entite_id' => (string) $user->id,
            'ancienne_valeur' => [
                ...$this->valeursTracees($user),
                'roles' => $user->roles->pluck('name')->all(),
            ],
        ]);
    }

    // Jamais de mot de passe ni de secret dans l'audit
    private function valeursTracees(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
        ];
    }
}
