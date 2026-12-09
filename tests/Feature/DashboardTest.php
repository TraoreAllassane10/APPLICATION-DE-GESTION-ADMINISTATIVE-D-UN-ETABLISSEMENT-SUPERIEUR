<?php

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\User;
use Spatie\Permission\Models\Role;

uses(\Illuminate\Foundation\Testing\RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }
});

function utilisateurDashboardAvecRole(RoleUser $role): User
{
    $user = User::factory()->create();
    $user->assignRole($role->value);

    return $user;
}

test('Un visiteur non connecté est redirigé vers la page de connexion', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});

test('Les rôles administratifs accèdent au dashboard', function (RoleUser $role) {
    // Connexion avant la création de l'année (l'observer d'audit exige un utilisateur connecté)
    $this->actingAs(utilisateurDashboardAvecRole($role));
    AnneeUniversitaire::factory()->create();

    $this->get(route('dashboard'))->assertOk();
})->with([
    'administrateur' => [RoleUser::ADMINISTRATEUR],
    'secrétaire' => [RoleUser::SCOLARITE],
    'comptable' => [RoleUser::COMPTABLE],
    'inspecteur' => [RoleUser::INSPECTEUR_PEDAGOGIQUE],
]);

test('Le professeur n\'accède pas au dashboard administratif', function () {
    $this->actingAs(utilisateurDashboardAvecRole(RoleUser::PROFESSEUR));
    AnneeUniversitaire::factory()->create();

    $this->get(route('dashboard'))->assertForbidden();
});
