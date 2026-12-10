<?php

namespace App\Modules\FraisAnnexe\Observers;

use App\Enums\TypeAction;
use App\Models\ActivityLog;
use App\Models\FraisConfiguration;
use Illuminate\Support\Facades\Auth;

// Audit des frais annexes (entité financière sensible)
class FraisAnnexeObserver
{
    public function created(FraisConfiguration $frais): void
    {
        ActivityLog::create([
            'user_id' => Auth::id(),
            'user_name' => Auth::user()?->name ?? 'Système',
            'action' => TypeAction::CREATION->value,
            'entite_type' => 'Frais annexes',
            'entite_id' => (string) $frais->id,
            'nouvelle_valeur' => $frais->toArray(),
        ]);
    }

    public function updated(FraisConfiguration $frais): void
    {
        ActivityLog::create([
            'user_id' => Auth::id(),
            'user_name' => Auth::user()?->name ?? 'Système',
            'action' => TypeAction::MODIFICATION->value,
            'entite_type' => 'Frais annexes',
            'entite_id' => (string) $frais->id,
            'ancienne_valeur' => $frais->getOriginal(),
            'nouvelle_valeur' => $frais->getChanges(),
        ]);
    }

    public function deleted(FraisConfiguration $frais): void
    {
        ActivityLog::create([
            'user_id' => Auth::id(),
            'user_name' => Auth::user()?->name ?? 'Système',
            'action' => TypeAction::SUPPRESSION->value,
            'entite_type' => 'Frais annexes',
            'entite_id' => (string) $frais->id,
            'ancienne_valeur' => $frais->getOriginal(),
        ]);
    }
}
