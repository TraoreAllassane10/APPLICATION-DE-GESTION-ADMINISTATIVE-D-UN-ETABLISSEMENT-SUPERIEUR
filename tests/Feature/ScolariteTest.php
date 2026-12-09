<?php

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\Niveau;
use App\Models\Scolarite;
use App\Models\User;
use App\Modules\Scolarite\Enums\ScolariteType;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    $this->actingAs(utilisateurScolariteAvecRole(RoleUser::ADMINISTRATEUR));
    $this->annee = AnneeUniversitaire::factory()->create();
    $this->niveau = Niveau::factory()->create();
});

function utilisateurScolariteAvecRole(RoleUser $role): User
{
    $user = User::factory()->create();
    $user->assignRole($role->value);

    return $user;
}

function donneesScolarite(array $surcharge = []): array
{
    return [
        'annee_id' => test()->annee->id,
        'niveau_id' => test()->niveau->id,
        'type' => ScolariteType::AFFECTE->value,
        'montant' => 150000,
        ...$surcharge,
    ];
}

test('L\'administrateur et le comptable créent une scolarité', function (RoleUser $role) {
    $this->actingAs(utilisateurScolariteAvecRole($role));

    $this->from('/scolarite')
        ->post('/scolarite', donneesScolarite())
        ->assertRedirect('/scolarite')
        ->assertSessionHasNoErrors();

    expect(Scolarite::where('annee_universitaire_id', $this->annee->id)
        ->where('niveau_id', $this->niveau->id)
        ->where('type', ScolariteType::AFFECTE->value)
        ->value('montant'))->toEqual(150000);
})->with([
    'administrateur' => [RoleUser::ADMINISTRATEUR],
    'comptable' => [RoleUser::COMPTABLE],
]);

test('Une deuxième scolarité du même type pour la même classe et la même année est refusée', function () {
    $this->post('/scolarite', donneesScolarite());

    $this->from('/scolarite')
        ->post('/scolarite', donneesScolarite(['montant' => 200000]))
        ->assertRedirect('/scolarite')
        ->assertSessionHasErrors('niveau_id');

    expect(Scolarite::count())->toBe(1);
});

test('Le même niveau et le même type sont acceptés sur une autre année', function () {
    $autreAnnee = AnneeUniversitaire::factory()->create();
    $this->post('/scolarite', donneesScolarite());

    $this->post('/scolarite', donneesScolarite(['annee_id' => $autreAnnee->id]))
        ->assertSessionHasNoErrors();

    expect(Scolarite::count())->toBe(2);
});

test('Un type de scolarité inconnu est refusé', function () {
    $this->post('/scolarite', donneesScolarite(['type' => 'Inconnu']))
        ->assertSessionHasErrors(['type' => 'Le type de scolarité sélectionné est invalide.']);

    expect(Scolarite::count())->toBe(0);
});

test('Un montant nul, négatif ou décimal est refusé', function ($montant) {
    $this->post('/scolarite', donneesScolarite(['montant' => $montant]))
        ->assertSessionHasErrors('montant');

    expect(Scolarite::count())->toBe(0);
})->with([0, -5000, 1500.5]);

test('La modification ne change que le montant', function () {
    $scolarite = Scolarite::factory()->create([
        'annee_universitaire_id' => $this->annee->id,
        'niveau_id' => $this->niveau->id,
        'type' => ScolariteType::AFFECTE->value,
        'montant' => 100000,
    ]);
    $autreNiveau = Niveau::factory()->create();

    $this->put("/scolarite/{$scolarite->id}/update", [
        'montant' => 175000,
        'niveau_id' => $autreNiveau->id,
        'type' => ScolariteType::NAFF->value,
    ])
        ->assertRedirect('/scolarite')
        ->assertSessionHasNoErrors();

    expect($scolarite->fresh())
        ->montant->toEqual(175000)
        ->niveau_id->toBe($this->niveau->id)
        ->type->toBe(ScolariteType::AFFECTE->value);
});

test('La suppression d\'une scolarité redirige vers la liste', function () {
    $scolarite = Scolarite::factory()->create([
        'annee_universitaire_id' => $this->annee->id,
        'niveau_id' => $this->niveau->id,
    ]);

    $this->from('/scolarite')
        ->delete("/scolarite/{$scolarite->id}/delete")
        ->assertRedirect('/scolarite');

    expect(Scolarite::count())->toBe(0);
});

test('La secrétaire de scolarité ne peut pas gérer les scolarités', function () {
    $this->actingAs(utilisateurScolariteAvecRole(RoleUser::SCOLARITE));

    $this->post('/scolarite', donneesScolarite())->assertForbidden();

    expect(Scolarite::count())->toBe(0);
});
