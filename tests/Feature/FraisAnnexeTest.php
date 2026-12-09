<?php

use App\Enums\RoleUser;
use App\Enums\TypeAction;
use App\Models\ActivityLog;
use App\Models\AnneeUniversitaire;
use App\Models\Etudiant;
use App\Models\FraisConfiguration;
use App\Models\Inscription;
use App\Models\Niveau;
use App\Models\Scolarite;
use App\Models\User;
use App\Modules\Etudiant\Enums\StatutEtudiant;
use App\Modules\FraisAnnexe\Enums\TypeFrais;
use App\Modules\Inscription\Enums\TypeInscription;
use App\Modules\Scolarite\Enums\ScolariteType;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    // Connexion avant toute création observée (audit)
    $this->actingAs(utilisateurFraisAvecRole(RoleUser::ADMINISTRATEUR));
    $this->annee = AnneeUniversitaire::factory()->create();
});

function utilisateurFraisAvecRole(RoleUser $role): User
{
    $user = User::factory()->create();
    $user->assignRole($role->value);

    return $user;
}

function creerFraisAnnexe(AnneeUniversitaire $annee, int $montant = 20000): FraisConfiguration
{
    return FraisConfiguration::create([
        'type' => TypeFrais::FRAIS_ANNEXE->value,
        'montant' => $montant,
        'annee_universitaire_id' => $annee->id,
    ]);
}

// ─── Consultation ─────────────────────────────────────────────────────────────

test('L\'administrateur et le comptable voient les frais annexes de toutes les années', function (RoleUser $role) {
    $autreAnnee = AnneeUniversitaire::factory()->create();
    creerFraisAnnexe($this->annee, 20000);
    creerFraisAnnexe($autreAnnee, 25000);

    $this->actingAs(utilisateurFraisAvecRole($role));

    $this->get('/frais-annexes')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('fraisAnnexe/Index')
            ->has('frais', 2)
            ->has('annees', 2)
            ->has('anneeTravailId'));
})->with([
    'administrateur' => [RoleUser::ADMINISTRATEUR],
    'comptable' => [RoleUser::COMPTABLE],
]);

test('La liste n\'affiche que les lignes de type frais annexe', function () {
    creerFraisAnnexe($this->annee);
    FraisConfiguration::create([
        'type' => 'autre_frais',
        'montant' => 5000,
        'annee_universitaire_id' => $this->annee->id,
    ]);

    $this->get('/frais-annexes')
        ->assertInertia(fn (Assert $page) => $page->has('frais', 1));
});

// ─── Création ─────────────────────────────────────────────────────────────────

test('L\'administrateur et le comptable définissent les frais annexes d\'une année', function (RoleUser $role) {
    $this->actingAs(utilisateurFraisAvecRole($role));

    $this->from('/frais-annexes')
        ->post('/frais-annexes', ['annee_id' => $this->annee->id, 'montant' => 20000])
        ->assertRedirect('/frais-annexes')
        ->assertSessionHasNoErrors();

    $this->assertDatabaseHas('frais_configurations', [
        'type' => TypeFrais::FRAIS_ANNEXE->value,
        'montant' => 20000,
        'annee_universitaire_id' => $this->annee->id,
    ]);
})->with([
    'administrateur' => [RoleUser::ADMINISTRATEUR],
    'comptable' => [RoleUser::COMPTABLE],
]);

test('Des frais annexes à 0 sont acceptés', function () {
    $this->post('/frais-annexes', ['annee_id' => $this->annee->id, 'montant' => 0])
        ->assertSessionHasNoErrors();

    $this->assertDatabaseHas('frais_configurations', ['montant' => 0]);
});

test('Une deuxième ligne de frais annexes pour la même année est refusée', function () {
    creerFraisAnnexe($this->annee);

    $this->post('/frais-annexes', ['annee_id' => $this->annee->id, 'montant' => 30000])
        ->assertSessionHasErrors(['annee_id' => 'Des frais annexes sont déjà définis pour cette année.']);

    $this->assertDatabaseCount('frais_configurations', 1);
});

test('Des données invalides sont refusées à la création', function (array $donnees, string $champ) {
    $this->post('/frais-annexes', $donnees)->assertSessionHasErrors($champ);

    $this->assertDatabaseCount('frais_configurations', 0);
})->with([
    'montant négatif' => [fn () => ['annee_id' => $this->annee->id, 'montant' => -1], 'montant'],
    'montant décimal' => [fn () => ['annee_id' => $this->annee->id, 'montant' => 1500.5], 'montant'],
    'montant absent' => [fn () => ['annee_id' => $this->annee->id], 'montant'],
    'année inexistante' => [fn () => ['annee_id' => 999999, 'montant' => 20000], 'annee_id'],
    'année absente' => [fn () => ['montant' => 20000], 'annee_id'],
]);

// ─── Modification ─────────────────────────────────────────────────────────────

test('Le montant des frais annexes d\'une année peut être modifié', function () {
    $frais = creerFraisAnnexe($this->annee, 20000);

    $this->put("/frais-annexes/{$frais->id}/update", ['annee_id' => $this->annee->id, 'montant' => 25000])
        ->assertSessionHasNoErrors();

    expect($frais->refresh()->montant)->toBe(25000);
});

test('La modification ne peut pas déplacer les frais sur une année déjà configurée', function () {
    $autreAnnee = AnneeUniversitaire::factory()->create();
    creerFraisAnnexe($autreAnnee, 30000);
    $frais = creerFraisAnnexe($this->annee, 20000);

    $this->put("/frais-annexes/{$frais->id}/update", ['annee_id' => $autreAnnee->id, 'montant' => 20000])
        ->assertSessionHasErrors('annee_id');

    expect($frais->refresh()->annee_universitaire_id)->toBe($this->annee->id);
});

test('Modifier les frais annexes ne change pas les inscriptions existantes', function () {
    $frais = creerFraisAnnexe($this->annee, 20000);
    $inscription = Inscription::factory()->create([
        'annee_universitaire_id' => $this->annee->id,
        'frais_annexe' => 20000,
        'montant_total' => 165000,
    ]);

    $this->put("/frais-annexes/{$frais->id}/update", ['annee_id' => $this->annee->id, 'montant' => 50000])
        ->assertSessionHasNoErrors();

    $inscription->refresh();
    expect($inscription->frais_annexe)->toBe(20000)
        ->and($inscription->montant_total)->toBe(165000);
});

test('Une ligne qui n\'est pas un frais annexe ne peut pas être modifiée ni supprimée ici', function () {
    $autre = FraisConfiguration::create([
        'type' => 'autre_frais',
        'montant' => 5000,
        'annee_universitaire_id' => $this->annee->id,
    ]);

    $this->put("/frais-annexes/{$autre->id}/update", ['annee_id' => $this->annee->id, 'montant' => 1])->assertNotFound();
    $this->delete("/frais-annexes/{$autre->id}/delete")->assertNotFound();

    expect($autre->refresh()->montant)->toBe(5000);
});

// ─── Suppression ──────────────────────────────────────────────────────────────

test('L\'administrateur et le comptable suppriment les frais annexes d\'une année', function (RoleUser $role) {
    $frais = creerFraisAnnexe($this->annee);

    $this->actingAs(utilisateurFraisAvecRole($role));

    $this->from('/frais-annexes')
        ->delete("/frais-annexes/{$frais->id}/delete")
        ->assertRedirect('/frais-annexes');

    $this->assertDatabaseMissing('frais_configurations', ['id' => $frais->id]);
})->with([
    'administrateur' => [RoleUser::ADMINISTRATEUR],
    'comptable' => [RoleUser::COMPTABLE],
]);

// ─── Autorisations ────────────────────────────────────────────────────────────

test('Un rôle non autorisé ne peut ni consulter, ni créer, ni modifier, ni supprimer des frais annexes', function (RoleUser $role) {
    $frais = creerFraisAnnexe($this->annee, 20000);

    $this->actingAs(utilisateurFraisAvecRole($role));

    $this->get('/frais-annexes')->assertForbidden();
    $this->post('/frais-annexes', ['annee_id' => $this->annee->id, 'montant' => 1])->assertForbidden();
    $this->put("/frais-annexes/{$frais->id}/update", ['annee_id' => $this->annee->id, 'montant' => 1])->assertForbidden();
    $this->delete("/frais-annexes/{$frais->id}/delete")->assertForbidden();

    expect($frais->refresh()->montant)->toBe(20000);
    $this->assertDatabaseCount('frais_configurations', 1);
})->with([
    'secrétaire' => [RoleUser::SCOLARITE],
    'inspecteur pédagogique' => [RoleUser::INSPECTEUR_PEDAGOGIQUE],
    'professeur' => [RoleUser::PROFESSEUR],
]);

// ─── Audit ────────────────────────────────────────────────────────────────────

test('Création, modification et suppression des frais annexes sont tracées dans l\'historique', function () {
    $this->post('/frais-annexes', ['annee_id' => $this->annee->id, 'montant' => 20000]);
    $frais = FraisConfiguration::first();

    $this->put("/frais-annexes/{$frais->id}/update", ['annee_id' => $this->annee->id, 'montant' => 25000]);
    $this->delete("/frais-annexes/{$frais->id}/delete");

    $actions = ActivityLog::where('entite_type', 'Frais annexes')
        ->where('entite_id', (string) $frais->id)
        ->pluck('action')
        ->all();

    expect($actions)->toBe([
        TypeAction::CREATION->value,
        TypeAction::MODIFICATION->value,
        TypeAction::SUPPRESSION->value,
    ]);
});

// ─── Lien avec l'inscription ──────────────────────────────────────────────────

test('Une inscription utilise les frais annexes définis depuis l\'écran pour son année', function () {
    $this->post('/frais-annexes', ['annee_id' => $this->annee->id, 'montant' => 30000])
        ->assertSessionHasNoErrors();

    $etudiant = Etudiant::factory()->create(['statut' => StatutEtudiant::AFFECTE->value]);
    $niveau = Niveau::factory()->create();
    Scolarite::factory()->create([
        'niveau_id' => $niveau->id,
        'annee_universitaire_id' => $this->annee->id,
        'type' => ScolariteType::AFFECTE->value,
        'montant' => 100000,
    ]);

    $this->postJson('/inscriptions', [
        'etudiant_ip' => $etudiant->ip,
        'annee_id' => $this->annee->id,
        'niveaux' => [$niveau->id],
        'type_inscription' => TypeInscription::NOUVELLE->value,
    ])->assertOk();

    $inscription = Inscription::first();
    expect($inscription->frais_annexe)->toBe(30000)
        ->and($inscription->montant_total)->toBe(130000);
});
