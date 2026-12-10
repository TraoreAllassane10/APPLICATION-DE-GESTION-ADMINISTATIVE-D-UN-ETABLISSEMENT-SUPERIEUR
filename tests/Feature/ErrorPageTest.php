<?php

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

// La page d'erreur Inertia n'est rendue qu'hors local et testing (bootstrap/app.php) :
// on simule la production. assertInertia vérifie que resources/js/pages/ErrorPage.tsx existe.
beforeEach(function () {
    app()->detectEnvironment(fn () => 'production');
});

afterEach(function () {
    app()->detectEnvironment(fn () => 'testing');
});

test('En production, une page inexistante affiche la page d\'erreur 404', function () {
    $this->get('/page-qui-n-existe-pas')
        ->assertNotFound()
        ->assertInertia(fn (Assert $page) => $page
            ->component('ErrorPage')
            ->where('status', 404));
});

test('En production, un accès interdit affiche la page d\'erreur 403', function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    $professeur = User::factory()->create();
    $professeur->assignRole(RoleUser::PROFESSEUR->value);
    $this->actingAs($professeur);
    AnneeUniversitaire::factory()->create();

    // Les paiements sont réservés à l'administrateur et au comptable
    $this->get('/paiements')
        ->assertForbidden()
        ->assertInertia(fn (Assert $page) => $page
            ->component('ErrorPage')
            ->where('status', 403));
});
