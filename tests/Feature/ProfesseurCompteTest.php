<?php

use App\Enums\RoleUser;
use App\Enums\TypeAction;
use App\Models\ActivityLog;
use App\Models\AnneeUniversitaire;
use App\Models\Cours;
use App\Models\Professeur;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    $this->admin = User::factory()->create();
    $this->admin->assignRole(RoleUser::ADMINISTRATEUR->value);
    $this->actingAs($this->admin);

    $this->annee = AnneeUniversitaire::factory()->create();
    $this->admin->update(['annee_active' => $this->annee->id]);
});

function donneesProfesseur(array $surcharge = []): array
{
    return [
        'option' => 1,
        'matricule' => 'ENS-00001',
        'nom_prenom' => 'KOUASSI Jean',
        'sexe' => 'M',
        'date_naissance' => '1985-03-12',
        'email' => 'jean.kouassi@example.com',
        'pays' => 'Côte d\'Ivoire',
        'specialite' => 'Informatique',
        'password' => 'secret',
        'telephone' => '0701020304',
        'diplome' => 'Master',
        'grade' => 1,
        'statut' => 1,
        'annee_prise_fonction' => 2020,
        'formation_continue' => 0,
        'nombre_heure_cours_prevue' => 0,
        'nombre_heure_cours_realise' => 0,
        ...$surcharge,
    ];
}

function infosFonction(): array
{
    return [
        'diplome' => 'Master',
        'grade' => 1,
        'statut' => 1,
        'annee_prise_fonction' => 2020,
    ];
}

/** Professeur lié à un compte Professeur et inscrit sur les années données. */
function professeurAvecCompte(array $annees): Professeur
{
    $user = User::factory()->create();
    $user->assignRole(RoleUser::PROFESSEUR->value);

    $professeur = Professeur::factory()->create(['user_id' => $user->id]);

    foreach ($annees as $annee) {
        $professeur->anneeAcademiques()->attach($annee->id, infosFonction());
    }

    return $professeur;
}

// ─── Suppression ─────────────────────────────────────────────────────────────

test('Supprimer un professeur de sa dernière année supprime aussi son compte', function () {
    $professeur = professeurAvecCompte([$this->annee]);
    $userId = $professeur->user_id;

    $this->from('/professeur')
        ->delete("/professeur/{$professeur->id}/delete")
        ->assertRedirect('/professeur')
        ->assertSessionHas('success');

    expect(Professeur::find($professeur->id))->toBeNull()
        ->and(User::find($userId))->toBeNull();

    $audit = ActivityLog::where('entite_type', 'Utilisateur')
        ->where('entite_id', (string) $userId)
        ->where('action', TypeAction::SUPPRESSION->value)
        ->first();

    expect($audit)->not->toBeNull()
        ->and($audit->ancienne_valeur['roles'])->toBe([RoleUser::PROFESSEUR->value]);
});

test('Un professeur encore inscrit sur une autre année garde sa fiche et son compte', function () {
    $autreAnnee = AnneeUniversitaire::factory()->create();
    $professeur = professeurAvecCompte([$this->annee, $autreAnnee]);

    $this->from('/professeur')->delete("/professeur/{$professeur->id}/delete")->assertRedirect('/professeur');

    expect(Professeur::find($professeur->id))->not->toBeNull()
        ->and(User::find($professeur->user_id))->not->toBeNull()
        ->and($professeur->anneeAcademiques()->pluck('annee_universitaire_id')->all())->toBe([$autreAnnee->id]);
});

test('Seuls l\'administrateur et l\'inspecteur pédagogique suppriment un professeur', function () {
    $professeur = professeurAvecCompte([$this->annee]);
    $comptable = User::factory()->create(['annee_active' => $this->annee->id]);
    $comptable->assignRole(RoleUser::COMPTABLE->value);

    $this->actingAs($comptable)->delete("/professeur/{$professeur->id}/delete")->assertForbidden();

    expect(Professeur::find($professeur->id))->not->toBeNull();
});

// ─── Espace professeur ───────────────────────────────────────────────────────

test('Un compte Professeur sans fiche professeur reçoit un 403 dans l\'espace professeur', function () {
    $orphelin = User::factory()->create(['annee_active' => $this->annee->id]);
    $orphelin->assignRole(RoleUser::PROFESSEUR->value);

    $this->actingAs($orphelin)->get('/professeur/dashboard')->assertForbidden();
});

// ─── Création d'un nouvel enseignant (option 1) ─────────────────────────────

test('La création d\'un nouvel enseignant crée sa fiche, son compte et ses disciplines', function () {
    $cours = Cours::factory()->create();

    $this->post('/professeur', donneesProfesseur(['cours_enseignes' => [$cours->id]]))
        ->assertRedirect('/professeur')
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    $professeur = Professeur::where('matricule', 'ENS-00001')->first();

    expect($professeur)->not->toBeNull()
        ->and($professeur->email)->toBe('jean.kouassi@example.com')
        ->and($professeur->user->email)->toBe('jean.kouassi@example.com')
        ->and($professeur->user->hasRole(RoleUser::PROFESSEUR->value))->toBeTrue()
        ->and($professeur->anneeAcademiques()->pluck('annee_universitaire_id')->all())->toBe([$this->annee->id])
        ->and($professeur->enseignements()->pluck('cours_id')->all())->toBe([$cours->id]);
});

test('Les champs facultatifs de la fonction peuvent être omis', function () {
    $donnees = donneesProfesseur();
    unset($donnees['formation_continue'], $donnees['nombre_heure_cours_prevue'], $donnees['nombre_heure_cours_realise']);

    $this->post('/professeur', $donnees)->assertRedirect('/professeur')->assertSessionHasNoErrors();

    $pivot = Professeur::where('matricule', 'ENS-00001')->first()->anneeAcademiques()->first()->pivot;

    expect($pivot->formation_continue)->toBeNull()
        ->and($pivot->nombre_heure_cours_prevue)->toBeNull();
});

test('Un email déjà utilisé par un compte est refusé sous le champ email', function () {
    User::factory()->create(['email' => 'jean.kouassi@example.com']);
    $nombreComptes = User::count();

    $this->from('/professeur/create')
        ->post('/professeur', donneesProfesseur())
        ->assertRedirect('/professeur/create')
        ->assertSessionHasErrors('email');

    expect(Professeur::count())->toBe(0)
        ->and(User::count())->toBe($nombreComptes);
});

test('Une erreur pendant la création n\'enregistre rien à moitié', function () {
    $this->from('/professeur/create')
        ->post('/professeur', donneesProfesseur(['cours_enseignes' => [999999]]))
        ->assertSessionHasErrors('cours_enseignes.0');

    expect(Professeur::count())->toBe(0)
        ->and(User::where('email', 'jean.kouassi@example.com')->exists())->toBeFalse();
});

test('Le nouvel enseignant exige identité, email et mot de passe', function () {
    $this->from('/professeur/create')
        ->post('/professeur', donneesProfesseur(['matricule' => '', 'nom_prenom' => '', 'email' => '', 'password' => '']))
        ->assertSessionHasErrors(['matricule', 'nom_prenom', 'email', 'password']);
});

test('Un mot de passe court est accepté pour un enseignant (pas de règle de longueur)', function () {
    $this->post('/professeur', donneesProfesseur(['password' => '1']))->assertSessionHasNoErrors();

    $user = Professeur::where('matricule', 'ENS-00001')->first()->user;

    expect(Hash::check('1', $user->password))->toBeTrue();
});

// ─── Réinscription d'un enseignant existant (option 2) ──────────────────────

function donneesEnseignantExistant(Professeur $professeur, array $surcharge = []): array
{
    return [
        'option' => 2,
        'professeur_id' => $professeur->id,
        'email' => '',
        'password' => '',
        ...infosFonction(),
        ...$surcharge,
    ];
}

test('Réinscrire un enseignant existant réutilise son compte au lieu d\'en créer un nouveau', function () {
    $ancienneAnnee = AnneeUniversitaire::factory()->create();
    $professeur = professeurAvecCompte([$ancienneAnnee]);
    $userId = $professeur->user_id;
    $nombreComptes = User::count();

    $this->post('/professeur', donneesEnseignantExistant($professeur, [
        'email' => 'nouvel.email@example.com',
        'password' => 'nouveau',
    ]))->assertRedirect('/professeur')->assertSessionHasNoErrors();

    $professeur->refresh();
    $user = User::find($userId);

    expect($professeur->user_id)->toBe($userId)
        ->and(User::count())->toBe($nombreComptes)
        ->and($user->email)->toBe('nouvel.email@example.com')
        ->and($professeur->email)->toBe('nouvel.email@example.com')
        ->and(Hash::check('nouveau', $user->password))->toBeTrue()
        ->and($user->hasRole(RoleUser::PROFESSEUR->value))->toBeTrue()
        ->and($professeur->anneeAcademiques()->count())->toBe(2);
});

test('Réinscrire un enseignant existant sans identifiants conserve son email et son mot de passe', function () {
    $ancienneAnnee = AnneeUniversitaire::factory()->create();
    $professeur = professeurAvecCompte([$ancienneAnnee]);
    $professeur->user->update(['password' => 'ancien']);
    $email = $professeur->user->email;

    $this->post('/professeur', donneesEnseignantExistant($professeur))
        ->assertRedirect('/professeur')
        ->assertSessionHasNoErrors();

    $user = $professeur->refresh()->user;

    expect($user->email)->toBe($email)
        ->and(Hash::check('ancien', $user->password))->toBeTrue()
        ->and($professeur->anneeAcademiques()->count())->toBe(2);
});

test('Réinscrire avec son propre email un enseignant existant est accepté', function () {
    $ancienneAnnee = AnneeUniversitaire::factory()->create();
    $professeur = professeurAvecCompte([$ancienneAnnee]);
    $email = $professeur->user->email;

    $this->post('/professeur', donneesEnseignantExistant($professeur, ['email' => $email]))
        ->assertSessionHasNoErrors();

    expect($professeur->refresh()->user->email)->toBe($email);
});

test('Réinscrire un enseignant existant ne modifie pas son identité', function () {
    $ancienneAnnee = AnneeUniversitaire::factory()->create();
    $professeur = professeurAvecCompte([$ancienneAnnee]);
    $nom = $professeur->nom_prenom;

    $this->post('/professeur', donneesEnseignantExistant($professeur, ['nom_prenom' => 'AUTRE Nom']))
        ->assertSessionHasNoErrors();

    expect($professeur->refresh()->nom_prenom)->toBe($nom);
});

test('Un enseignant déjà enregistré sur l\'année de travail ne peut pas l\'être une seconde fois', function () {
    $professeur = professeurAvecCompte([$this->annee]);

    $this->from('/professeur/create')
        ->post('/professeur', donneesEnseignantExistant($professeur))
        ->assertSessionHasErrors('professeur_id');

    expect($professeur->anneeAcademiques()->count())->toBe(1);
});

test('Un enseignant existant sans compte doit recevoir un email et un mot de passe', function () {
    $ancienneAnnee = AnneeUniversitaire::factory()->create();
    $professeur = Professeur::factory()->create();
    $professeur->anneeAcademiques()->attach($ancienneAnnee->id, infosFonction());

    $this->from('/professeur/create')
        ->post('/professeur', donneesEnseignantExistant($professeur))
        ->assertSessionHasErrors(['email', 'password']);

    // Rien n'est enregistré : la transaction est annulée
    expect($professeur->anneeAcademiques()->count())->toBe(1);

    $this->post('/professeur', donneesEnseignantExistant($professeur, [
        'email' => 'compte.recree@example.com',
        'password' => 'abc',
    ]))->assertSessionHasNoErrors();

    expect($professeur->refresh()->user?->email)->toBe('compte.recree@example.com');
});

test('L\'email d\'un autre compte est refusé pour un enseignant existant', function () {
    $ancienneAnnee = AnneeUniversitaire::factory()->create();
    $professeur = professeurAvecCompte([$ancienneAnnee]);

    $this->from('/professeur/create')
        ->post('/professeur', donneesEnseignantExistant($professeur, ['email' => $this->admin->email]))
        ->assertSessionHasErrors('email');
});

// ─── Modification ────────────────────────────────────────────────────────────

test('La modification d\'un professeur met à jour sa fiche, sa fonction et le nom de son compte', function () {
    $professeur = professeurAvecCompte([$this->annee]);

    $this->put("/professeur/{$professeur->id}/update", [
        'matricule' => $professeur->matricule,
        'nom_prenom' => 'KONAN Paul',
        'sexe' => 'M',
        'date_naissance' => '1980-01-01',
        'pays' => 'Côte d\'Ivoire',
        'specialite' => 'Mathématiques',
        'telephone' => '',
        'diplome' => 'Doctorat',
        'grade' => 2,
        'statut' => 1,
        'annee_prise_fonction' => 2018,
    ])->assertRedirect('/professeur')->assertSessionHasNoErrors();

    $professeur->refresh();

    expect($professeur->nom_prenom)->toBe('KONAN Paul')
        ->and($professeur->user->name)->toBe('KONAN Paul')
        ->and($professeur->anneeAcademiques()->first()->pivot->diplome)->toBe('Doctorat');
});

test('La modification d\'un professeur refuse les champs obligatoires vides', function () {
    $professeur = professeurAvecCompte([$this->annee]);

    $this->from("/professeur/{$professeur->id}/edit")
        ->put("/professeur/{$professeur->id}/update", ['nom_prenom' => ''])
        ->assertRedirect("/professeur/{$professeur->id}/edit")
        ->assertSessionHasErrors(['nom_prenom', 'diplome']);
});

// ─── Commande de nettoyage ───────────────────────────────────────────────────

test('La commande de nettoyage supprime uniquement les comptes Professeur orphelins', function () {
    $professeur = professeurAvecCompte([$this->annee]);

    $orphelin = User::factory()->create();
    $orphelin->assignRole(RoleUser::PROFESSEUR->value);

    $multiRole = User::factory()->create();
    $multiRole->assignRole([RoleUser::PROFESSEUR->value, RoleUser::COMPTABLE->value]);

    $this->artisan('professeurs:nettoyer-comptes --dry-run')->assertSuccessful();
    expect(User::find($orphelin->id))->not->toBeNull();

    $this->artisan('professeurs:nettoyer-comptes')->assertSuccessful();

    expect(User::find($orphelin->id))->toBeNull()
        ->and(User::find($professeur->user_id))->not->toBeNull()
        ->and(User::find($multiRole->id))->not->toBeNull()
        ->and(User::find($this->admin->id))->not->toBeNull();

    // Idempotente
    $this->artisan('professeurs:nettoyer-comptes')->expectsOutput('Aucun compte Professeur orphelin.')->assertSuccessful();
});
