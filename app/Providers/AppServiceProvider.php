<?php

namespace App\Providers;

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\Etudiant;
use App\Models\Evaluation;
use App\Models\Filiere;
use App\Models\Inscription;
use App\Models\Niveau;
use App\Models\Note;
use App\Models\Paiement;
use App\Models\Scolarite;
use App\Modules\AnneeAcademique\Observers\AnneeUniversitaireObserver;
use App\Modules\Etudiant\Observes\EtudiantObserver;
use App\Modules\Evaluation\Events\EvaluationNoteUpdated;
use App\Modules\Evaluation\Events\EvaluationUpdated;
use App\Modules\Evaluation\Policies\ProfesseurEvaluationPolicy;
use App\Modules\Filiere\Observers\FiliereObserver;
use App\Modules\FraisAnnexe\Observers\FraisAnnexeObserver;
use App\Modules\Inscription\Observers\InscriptionObserver;
use App\Modules\Moyenne\Listeners\UpdateMoyenneEnseignement;
use App\Modules\Niveau\Observers\NiveauObserver;
use App\Modules\Note\Observers\NoteObserver;
use App\Modules\Paiement\Observers\PaiementObserver;
use App\Modules\Scolarite\Observers\ScolariteObserver;
use App\Modules\Utilisateur\Observers\UserObserver;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Inertia\Inertia;
use Inertia\ExceptionResponse;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Plusieurs migrations existantes référencent des enums via App\Enums\
        // alors que les enums réels sont dans leurs modules respectifs.
        // Ces alias évitent de modifier les migrations existantes.
        if (!class_exists(\App\Enums\StatutEtudiant::class)) {
            class_alias(
                \App\Modules\Etudiant\Enums\StatutEtudiant::class,
                \App\Enums\StatutEtudiant::class
            );
        }

        if (!class_exists(\App\Enums\ScolariteType::class)) {
            class_alias(
                \App\Modules\Scolarite\Enums\ScolariteType::class,
                \App\Enums\ScolariteType::class
            );
        }

        if (!class_exists(\App\Enums\TypeInscription::class)) {
            class_alias(
                \App\Modules\Inscription\Enums\TypeInscription::class,
                \App\Enums\TypeInscription::class
            );
        }
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::before(function ($user, $ability) {
            return $user->hasRole(RoleUser::ADMINISTRATEUR->value) ? true : null;
        });

        // Enregistrement des policies
        Gate::policy(Evaluation::class, ProfesseurEvaluationPolicy::class);
        Gate::policy(\App\Models\Bulletin::class, \App\Modules\Bulletin\Policies\BulletinPolicy::class);

        // Enregistrement des observers
        Etudiant::observe(EtudiantObserver::class);
        Inscription::observe(InscriptionObserver::class);
        Paiement::observe(PaiementObserver::class);
        AnneeUniversitaire::observe(AnneeUniversitaireObserver::class);
        Scolarite::observe(ScolariteObserver::class);
        Filiere::observe(FiliereObserver::class);
        Niveau::observe(NiveauObserver::class);
        Note::observe(NoteObserver::class);
        \App\Models\FraisConfiguration::observe(FraisAnnexeObserver::class);
        \App\Models\User::observe(UserObserver::class);

        // Enregistrement des events
        Event::listen(
            EvaluationNoteUpdated::class,
            UpdateMoyenneEnseignement::class
        );

        Event::listen(
            EvaluationUpdated::class,
            UpdateMoyenneEnseignement::class
        );

        // Inertia::handleExceptionsUsing(function (ExceptionResponse $response) {
        //     if (in_array($response->statusCode(), [403, 404, 500, 503])) {
        //         return $response->render('ErrorPage', [
        //             'status' => $response->statusCode(),
        //         ])->withSharedData();
        //     }
        // });
    }
}
