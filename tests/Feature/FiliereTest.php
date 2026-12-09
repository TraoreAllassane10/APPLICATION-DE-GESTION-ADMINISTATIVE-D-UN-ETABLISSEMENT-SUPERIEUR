<?php

use App\Enums\RoleUser;
use App\Models\ActivityLog;
use App\Models\AnneeUniversitaire;
use App\Models\Filiere;
use App\Models\Niveau;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    // Connexion avant toute création observée (audit)
    $this->actingAs(utilisateurFiliereAvecRole(RoleUser::ADMINISTRATEUR));
    AnneeUniversitaire::factory()->create();
});

function utilisateurFiliereAvecRole(RoleUser $role): User
{
    $user = User::factory()->create();
    $user->assignRole($role->value);

    return $user;
}

test('La création d\'une filière redirige et l\'enregistre', function () {
    $this->from('/filiere')
        ->post('/filiere', ['nom' => 'Informatique de gestion'])
        ->assertRedirect('/filiere')
        ->assertSessionHasNoErrors();

    expect(Filiere::where('nom', 'Informatique de gestion')->exists())->toBeTrue();
    expect(ActivityLog::where('entite_type', 'Fillière')->count())->toBe(1);
});

test('Le nom de la filière est obligatoire (erreur sous le champ)', function () {
    $this->from('/filiere')
        ->post('/filiere', ['nom' => ''])
        ->assertRedirect('/filiere')
        ->assertSessionHasErrors(['nom' => 'Le nom de la filière est requis.']);

    expect(Filiere::count())->toBe(0);
});

test('La modification d\'une filière redirige vers la liste', function () {
    $filiere = Filiere::factory()->create(['nom' => 'Ancien']);

    $this->from("/filiere/{$filiere->id}/edit")
        ->put("/filiere/{$filiere->id}/update", ['nom' => 'Nouveau'])
        ->assertRedirect('/filiere')
        ->assertSessionHasNoErrors();

    expect($filiere->fresh()->nom)->toBe('Nouveau');
});

test('La suppression d\'une filière supprime ses classes en cascade', function () {
    $filiere = Filiere::factory()->create();
    Niveau::factory()->create(['filiere_id' => $filiere->id]);

    $this->from('/filiere')
        ->delete("/filiere/{$filiere->id}/delete")
        ->assertRedirect('/filiere');

    expect(Filiere::count())->toBe(0)
        ->and(Niveau::count())->toBe(0);
});

test('Les rôles sans accès pédagogique ne peuvent pas gérer les filières', function (RoleUser $role) {
    $filiere = Filiere::factory()->create();
    $this->actingAs(utilisateurFiliereAvecRole($role));

    $this->post('/filiere', ['nom' => 'X'])->assertForbidden();
    $this->delete("/filiere/{$filiere->id}/delete")->assertForbidden();

    expect(Filiere::count())->toBe(1);
})->with([
    'comptable' => [RoleUser::COMPTABLE],
    'secrétaire' => [RoleUser::SCOLARITE],
    'professeur' => [RoleUser::PROFESSEUR],
]);
