<?php

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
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

test('L\'inspecteur pédagogique ne reçoit aucune donnée financière ni d\'inscription', function () {
    $this->actingAs(utilisateurDashboardAvecRole(RoleUser::INSPECTEUR_PEDAGOGIQUE));
    AnneeUniversitaire::factory()->create();

    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->has('stats_globales')
            ->has('repartitionNiveaux')
            ->has('pedagogie')
            ->missing('stats_financiere')
            ->missing('derniers_paiements')
            ->missing('dernieres_inscriptions'));
});

test('Le comptable reçoit les finances mais pas le bloc pédagogique', function () {
    $this->actingAs(utilisateurDashboardAvecRole(RoleUser::COMPTABLE));
    AnneeUniversitaire::factory()->create();

    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('stats_financiere')
            ->has('derniers_paiements')
            ->has('dernieres_inscriptions')
            ->missing('pedagogie'));
});

test('La secrétaire de scolarité reçoit les inscriptions mais pas les finances', function () {
    $this->actingAs(utilisateurDashboardAvecRole(RoleUser::SCOLARITE));
    AnneeUniversitaire::factory()->create();

    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('dernieres_inscriptions')
            ->missing('stats_financiere')
            ->missing('derniers_paiements')
            ->missing('pedagogie'));
});

test('L\'administrateur reçoit les finances et le bloc pédagogique', function () {
    $this->actingAs(utilisateurDashboardAvecRole(RoleUser::ADMINISTRATEUR));
    AnneeUniversitaire::factory()->create();

    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('stats_financiere')
            ->has('derniers_paiements')
            ->has('dernieres_inscriptions')
            ->has('pedagogie'));
});

test('Le professeur n\'accède pas au dashboard administratif', function () {
    $this->actingAs(utilisateurDashboardAvecRole(RoleUser::PROFESSEUR));
    AnneeUniversitaire::factory()->create();

    $this->get(route('dashboard'))->assertForbidden();
});
