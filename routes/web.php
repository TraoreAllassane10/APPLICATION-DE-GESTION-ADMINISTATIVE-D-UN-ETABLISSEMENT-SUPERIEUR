<?php


use App\Modules\AnneeAcademique\controllers\AnneeAcademiqueController;
use App\Modules\Bulletin\Controllers\BulletinController;
use App\Modules\Cours\Controllers\CoursController;
use App\Modules\Dashboard\Controllers\DashboardController;
use App\Modules\Dashboard\Controllers\ProfesseurDashboardController;
use App\Modules\Enseignement\Controllers\EnseignementController;
use App\Modules\Etudiant\Controllers\EtudiantController;
use App\Modules\Evaluation\Controllers\EvaluationController;
use App\Modules\Evaluation\Controllers\ProfesseurEvaluationController;
use App\Modules\Filiere\Controllers\FiliereController;
use App\Modules\HistoriqueActivite\Controllers\ActivityLogController;
use App\Modules\Inscription\Controllers\InscriptionController;
use App\Modules\Moyenne\Controllers\MoyenneController;
use App\Modules\Moyenne\Controllers\ProfesseurMoyenneController;
use App\Modules\Niveau\Controllers\NiveauController;
use App\Modules\Note\Controllers\NoteController;
use App\Modules\Note\Controllers\ProfesseurNoteController;
use App\Modules\Notification\Controllers\NotificationController;
use App\Modules\Paiement\Controllers\PaiementController;
use App\Modules\FraisAnnexe\Controllers\FraisAnnexeController;
use App\Modules\PeriodeAcademique\Controllers\PeriodeAcdemiqueController;
use App\Modules\Personnel\Controllers\PersonnelController;
use App\Modules\Professeur\Controllers\ProfesseurController;
use App\Modules\Scolarite\Controllers\ScolariteController;
use App\Modules\Utilisateur\Controllers\UserController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('auth/login', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');


// annee.requise : sans année de travail, redirige l'admin vers /annee et renvoie 409 aux autres (sauf années, configuration, notifications)
Route::middleware(['auth', 'verified', 'annee.requise'])->group(function () {

    // Configurations
    Route::get('/configurations', [AnneeAcademiqueController::class, "editAnneeActive"])->name('edit.anneeActive');

    // Dashboard
    Route::middleware(["role:Administrateur,Secrétaire de scolarité,Comptable,Inspecteur pedagogique"])
        ->get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    //Routes annnée academique
    Route::controller(AnneeAcademiqueController::class)->group(function () {
        // CRUD des années : réservé à l'Administrateur
        Route::middleware('administrateur')->group(function () {
            Route::get("annee", "index")->name("annee");
            Route::post("annee", "store")->name("annee.store");
            Route::get("annee/{annee}/edit", "edit")->name("annee.edit");
            Route::put("annee/{annee}/update", "update")->name("annee.update");
            Route::delete("annee/{annee}/delete", "delete")->name("annee.delete");
        });

        // Changement de l'année de travail : tout utilisateur connecté
        Route::put("annee/{annee}/change-annee", "changeAnneeActive")->name("annee.change");
    });

    // Routes Etudiant : réservées à l'Administrateur et à la Secrétaire de scolarité
    Route::controller(EtudiantController::class)
        ->middleware(["role:Administrateur,Secrétaire de scolarité"])
        ->group(function () {
            Route::get("etudiants", "index")->name("etudiants");
            Route::get("etudiants/{etudiant}/show", "show")->name("etudiants.show");
            Route::get("etudiants/create", "create")->name("etudiants.create");
            Route::post("etudiants", "store")->name("etudiants.store");
            Route::get("etudiants/{etudiant}/edit", "edit")->name("etudiants.edit");
            Route::put("etudiants/{etudiant}/update", "update")->name("etudiants.update");
            Route::delete("etudiants/{etudiant}/delete", "delete")->name("etudiants.delete");

            Route::get('/etudiants/{etudiant}/fiche', "getFicheIndentification")->name('etudiants.fiche');
            Route::get('/etudiants/{etudiant}/certificat-scolarite', "certificatDeScolarite")->name('etudiants.certificatDeScolarite');
        });

    // Routes Inscription
    Route::controller(InscriptionController::class)
        ->middleware(["role:Administrateur,Secrétaire de scolarité,Comptable"])
        ->group(function () {
            Route::get("/inscriptions", "index")->name("inscriptions.index");
            Route::get("/inscriptions/create",  "create")->name("inscriptions.create");
            Route::post("/inscriptions", "store")->name("inscriptions.store");
            Route::get("/inscriptions/{inscription}", "show")->name("inscriptions.show");
            Route::get("/inscriptions/{inscription}/edit", "edit")->name("inscriptions.edit");
            Route::put("/inscriptions/{inscription}/update", "update")->name("inscriptions.update");
            Route::delete("/inscriptions/{inscription}/delete", "delete")->name("inscriptions.delete");
        });

    // Routes Professeur
    Route::controller(ProfesseurController::class)
        ->middleware(["role:Administrateur,Inspecteur pedagogique"])
        ->group(function () {
            Route::get("professeur", "index")->name("professeur");
            Route::get("professeur/create", "create")->name("professeur.create");
            Route::post("professeur", "store")->name("professeur.store");
            Route::get("professeur/{professeur}/show", "show")->name("professeur.show");
            Route::get("professeur/{professeur}/edit", "edit")->name("professeur.edit");
            Route::put("professeur/{professeur}/update", "update")->name("professeur.update");
            Route::delete("professeur/{professeur}/delete", "delete")->name("professeur.delete");
            Route::get("professeur/export", "export")->name("professeur.export");
        });

    // Routes Niveau
    Route::controller(NiveauController::class)->group(function () {
        Route::get("niveau", "index")->name("niveau");
        Route::post("niveau", "store")->name("niveau.store");
        Route::get("niveau/{niveau}/edit", "edit")->name("niveau.edit");
        Route::put("niveau/{niveau}/update", "update")->name("niveau.update");
        Route::delete("niveau/{niveau}/delete", "delete")->name("niveau.delete");

        Route::middleware(["role:Administrateur,Secrétaire de scolarité,Comptable,Inspecteur pedagogique"])->group(function () {
            Route::get("/niveau/{niveau}/liste-de-classe", "listeDeClasse")->name("niveau.liste");
            Route::get("/niveau/{niveau}/liste-de-classe/imprimer", "downloadListeDeClase")->name("niveau.liste.download");
            Route::get("/niveau/{niveau}/liste-de-classe/export", "exportListeDeClasseExcel")->name("niveau.liste.export");
        });
    });

    Route::controller(NotificationController::class)->group(function () {
        Route::get('notifications', 'index')->name('notifications');
        Route::get('notifications/dernieres', 'dernieresNotifications')->name('notifications.dernieres');
        Route::put('notifications/{notification}/marquer-comme-lue', 'marquerNotificationCommeLue')->name('notifications.marquerNotificationCommeLue');
        Route::put('notifications/marquer-tout-comme-lue', 'marquerTouteNotificationCommeLue')->name('notifications.marquerTouteNotificationCommeLue');
        Route::delete('notifications/{notification}/delete', 'delete')->name('notifications.delete');
        Route::delete('notifications/clear', 'clear')->name('notifications.clear');
    });

    // Gestion des utilisateurs : réservée à l'Administrateur
    Route::controller(UserController::class)
        ->middleware('administrateur')
        ->group(function () {
            Route::get("utilisateurs", "index")->name("utilisateur");
            Route::post("utilisateurs", "store")->name("utilisateurs.store");
            Route::delete("utilisateurs/{utilisateur}/delete", "delete")->name("utilisateurs.delete");
        });

    // ADMINISTRATEUR
    Route::middleware(["role:Administrateur,Comptable"])->group(function () {
        // Routes Paiement
        Route::controller(PaiementController::class)->group(function () {
            Route::get('/paiements', 'index')->name('paiements');
            Route::post("/inscriptions/{inscription}/paiement", "store")->name("paiements.store");
            Route::get('/paiements/{paiement}/recu', "recu")->name('paiements.recu');
            Route::delete('/paiements/{paiement}/delete', "delete")->name('paiements.delete');
            Route::get('/inscriptions/{inscription}/recap-paiements', "recapitulatifPaiement")->name('paiements.recap');
            Route::get('/paiements/export', "exportPaiements")->name('paiements.exportPaiements');
        });

        // Routes Frais annexes (un montant par année, onglet Configurations)
        Route::controller(FraisAnnexeController::class)->group(function () {
            Route::get('frais-annexes', 'index')->name('frais-annexes');
            Route::post('frais-annexes', 'store')->name('frais-annexes.store');
            Route::put('frais-annexes/{frais}/update', 'update')->name('frais-annexes.update');
            Route::delete('frais-annexes/{frais}/delete', 'delete')->name('frais-annexes.delete');
        });

        // Routes Scolarite
        Route::controller(ScolariteController::class)->group(function () {
            Route::get("scolarite", "index")->name("scolarite");
            Route::post("scolarite", "store")->name("scolarite.store");
            Route::get("scolarite/{scolarite}/edit", "edit")->name("scolarite.edit");
            Route::put("scolarite/{scolarite}/update", "update")->name("scolarite.update");
            Route::delete("scolarite/{scolarite}/delete", "delete")->name("scolarite.delete");
        });

        // Routes Historiques des actions
        Route::controller(ActivityLogController::class)->group(function () {
            Route::get("historiques", "index")->name("historique");
            Route::get("historiques/{activite}", "show")->name("historique.show");
        });

        // ----------------------------GESTION DU PERSONNEL-------------------------------
        Route::controller(PersonnelController::class)->group(function () {
            Route::get("personnels", "index")->name("personnels");
            Route::get("personnels/create", "create")->name("personnels.create");
            Route::post("personnels", "store")->name("personnels.store");
            Route::get("personnels/{personnel}/show", "show")->name("personnels.show");
            Route::get("personnels/{personnel}/edit", "edit")->name("personnels.edit");

            // Post, parce que j'utilise formData coté frontent. FormData ne supporte pas PUT
            Route::put("personnels/{personnel}/update", "update")->name("personnels.update");
            Route::delete("/personnels/{personnel}/delete", "delete")->name("personnels.delete");
        });
    });

    // INSPECTEUR PEDAGOGIQUE
    Route::middleware('inspecteur_pedagogique')->group(function () {
        // Routes Periode académique
        Route::controller(PeriodeAcdemiqueController::class)->group(function () {
            Route::get("periodes", "index")->name("periodes");
            Route::get("periodes/create", "create")->name("periodes.create");
            Route::post("periodes", "store")->name("periodes.store");
            Route::get("periodes/{periode}/show", "show")->name("periodes.show");
            Route::get("periodes/{periode}/edit", "edit")->name("periodes.edit");
            Route::put("periodes/{periode}/update", "update")->name("periodes.update");
            Route::delete("periodes/{periode}/delete", "delete")->name("periodes.delete");
        });

        //Routes filiere
        Route::controller(FiliereController::class)->group(function () {
            Route::get("filiere", "index")->name("filiere");
            Route::post("filiere", "store")->name("filiere.store");
            Route::get("filiere/{filiere}/edit", "edit")->name("filiere.edit");
            Route::put("filiere/{filiere}/update", "update")->name("filiere.update");
            Route::delete("filiere/{filiere}/delete", "delete")->name("filiere.delete");
        });

        //Routes Cours
        Route::controller(CoursController::class)->group(function () {
            Route::get("cours", "index")->name("cours");
            Route::get('cours/liste', "getCours")->name('cours.liste');
            Route::post("cours", "store")->name("cours.store");
            Route::get("cours/{cours}/edit", "edit")->name("cours.edit");
            Route::put("cours/{cours}/update", "update")->name("cours.update");
            Route::delete("cours/{cours}/delete", "delete")->name("cours.delete");
        });

        // Routes Enseignement
        Route::controller(EnseignementController::class)->group(function () {
            Route::get('/enseignements', 'index')->name('enseignements');
            Route::post("/enseignements", "store")->name("enseignement.store");
            Route::get("/enseignements/{enseignement}", "findEnseignement")->name("enseignement.findEnseignement");
            Route::put("/enseignements/{enseignement}/update", "update")->name("enseignement.update");
            Route::delete("/enseignements/{enseignement}/delete", "destroy")->name("enseignement.delete");
            Route::put('/enseignement/{enseignement}/update-coefficient-in-classe', 'updateCoefficentInClasse');
        });

        // Routes Evaluations
        Route::controller(EvaluationController::class)->group(function () {
            Route::get('evaluations', 'index')->name('evaluations');
            Route::post('evaluations', 'store')->name('evaluations.store');
            Route::get("evaluations/create", "create")->name("evaluations.create");
            Route::get("evaluations/{evaluation}/edit", "edit")->name("evaluations.edit");
            Route::put("evaluations/{evaluation}/update", "update")->name("evaluations.update");
            Route::delete('evaluations/{evaluation}/delete', "destroy")->name('evaluations.destroy');
        });

        // Routes Note
        Route::controller(NoteController::class)->group(function () {
            Route::get("notes/{evaluation}/create-note", "create")->name("notes.create");
            Route::put('notes/update', "update")->name('notes.update');
        });

        // Routes Moyenne
        Route::controller(MoyenneController::class)->group(function () {
            Route::get('moyennes', 'index')->name('moyennes');
            Route::get('moyennes/search', "getMoyennes")->name('moyennes.getMoyennes');
        });

        // Routes Bulletin
        Route::controller(BulletinController::class)->group(function () {
            Route::get("bulletins", "index")->name("bulletins");
            Route::get('bulletins/search', "getBulletins")->name('bulletins.getBulletins');
            Route::post('bulletins/generer', "generer")->name('bulletins.generer');
            Route::put('bulletins/{bulletin}/valider', "valider")->name('bulletins.valider');
            Route::put('bulletins/{bulletin}/publier', "publier")->name('bulletins.publier');
            Route::get('bulletins/{bulletin}/telecharger-bulletin-pdf', "telechargerBulletin")->name('bulletins.telechargerBulletinPdf');
            Route::get('/classes/{classe}/periodes/{periode}/download-zip', 'telechargerZip')->name('bulletins.download-zip');
        });
    });

    // PROFESSEUR
    Route::middleware('professeur')->group(function () {
        // Dashboard
        Route::get('/professeur/dashboard', [ProfesseurDashboardController::class, 'index'])->name('professeur.dashboard');

        // Routes Evaluations
        Route::controller(ProfesseurEvaluationController::class)->group(function () {
            Route::get('/professeur/evaluations', 'index')->name('professeur.evaluations');
            Route::post('/professeur/evaluations', 'store')->name('professeur.evaluations.store');
            Route::get("/professeur/evaluations/create", "create")->name("professeur.evaluations.create");
            Route::get("/professeur/evaluations/{evaluation}/edit", "edit")->name("professeur.evaluations.edit");
            Route::put("/professeur/evaluations/{evaluation}/update", "update")->name("professeur.evaluations.update");
            Route::delete('/professeur/evaluations/{evaluation}/delete', "destroy")->name('professeur.evaluations.destroy');

            Route::get('/professeur/evaluations/{evaluation}/send-to-pedagogique', "sendEvaluationToPedagogique")->name('professeur.evaluations.send_pedagogique');
        });

        // Routes Note
        Route::controller(ProfesseurNoteController::class)->group(function () {
            Route::get("/professeur/notes/{evaluation}/create-note", "create")->name("professeur.notes.create");
            Route::put('/professeur/evaluation/notes/update', "update")->name('professeur.notes.update');
        });

        // Routes Moyenne
        Route::controller(ProfesseurMoyenneController::class)->group(function () {
            Route::get('/professeur/moyennes', 'index')->name('professeur.moyennes');
            Route::get('/professeur/moyennes/search', "getMoyennes")->name('professeur.moyennes.getMoyennes');
            Route::post('/professeur/moyennes/{moyenne}/update-appreciation', "updateAppreciation")->name('professeur.moyennes.update-appreciation');
        });
    });
});

require __DIR__ . '/settings.php';
