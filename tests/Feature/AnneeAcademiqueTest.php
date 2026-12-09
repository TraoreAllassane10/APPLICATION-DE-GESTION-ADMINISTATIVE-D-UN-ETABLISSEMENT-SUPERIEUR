<?php

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\Inscription;
use App\Models\User;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }
});

// Crée un utilisateur avec le rôle donné (Administrateur par défaut)
function utilisateurAnneeAvecRole(RoleUser $role = RoleUser::ADMINISTRATEUR): User
{
    $user = User::factory()->create();
    $user->assignRole($role->value);

    return $user;
}

test('Un administrateur peut creer une année academique', function () {
    $this->actingAs(utilisateurAnneeAvecRole());

    $response = $this->post('/annee', [
        "libelle" => "2025-2026",
        "date_debut" => "2025-09-01",
        "date_fin" => "2026-07-31",
    ]);

    $response->assertRedirect(route('annee'));
    $response->assertSessionHasNoErrors();

    $this->assertDatabaseHas("annee_universitaires", ["libelle" => "2025-2026"]);
});

test("Une création invalide renvoie les erreurs de validation et n'enregistre rien", function () {
    $this->actingAs(utilisateurAnneeAvecRole());

    $response = $this->post('/annee', [
        "libelle" => "",
        "date_debut" => "",
        "date_fin" => "",
    ]);

    $response->assertStatus(302);
    $response->assertSessionHasErrors(["libelle", "date_debut", "date_fin"]);

    expect(AnneeUniversitaire::count())->toBe(0);
});

test("L'année active est propre à chaque utilisateur", function () {
    $admin = utilisateurAnneeAvecRole();
    $this->actingAs($admin);

    $anneeA = AnneeUniversitaire::factory()->create();
    $anneeB = AnneeUniversitaire::factory()->create();

    $utilisateurA = utilisateurAnneeAvecRole(RoleUser::COMPTABLE);
    $utilisateurA->update(["annee_active" => $anneeA->id]);

    $utilisateurB = utilisateurAnneeAvecRole(RoleUser::SCOLARITE);
    $utilisateurB->update(["annee_active" => $anneeB->id]);

    $service = app(AnneeAcademiqueService::class);

    $this->actingAs($utilisateurA);
    expect($service->getAnneeActive()->id)->toBe($anneeA->id);

    // Le cache de A ne doit pas être servi à B
    $this->actingAs($utilisateurB);
    expect($service->getAnneeActive()->id)->toBe($anneeB->id);
});

test('Date fin doit etre supérieur a date debut', function () {
    $this->actingAs(utilisateurAnneeAvecRole());

    $response = $this->post("/annee", [
        "libelle" => "2025-2026",
        "date_debut" => "01-09-2025",
        "date_fin" => "01-01-2025"
    ]);

    $response->assertSessionHasErrors("date_fin");
});

test('Un administrateur peut supprimer une année sans inscrit', function () {
    $this->actingAs(utilisateurAnneeAvecRole());

    $annee = AnneeUniversitaire::factory()->create();

    $this->from('/annee')
        ->delete("annee/{$annee->id}/delete")
        ->assertRedirect('/annee')
        ->assertSessionHasNoErrors();

    $this->assertDatabaseMissing("annee_universitaires", ["id" => $annee->id]);
});

test("Une année possédant au moins un inscrit ne peut pas être supprimée", function () {
    $this->actingAs(utilisateurAnneeAvecRole());

    $annee = AnneeUniversitaire::factory()->create();
    $inscription = Inscription::factory()->create(["annee_universitaire_id" => $annee->id]);

    $this->from('/annee')
        ->delete("annee/{$annee->id}/delete")
        ->assertRedirect('/annee')
        ->assertSessionHasErrors("annee");

    $this->assertDatabaseHas("annee_universitaires", ["id" => $annee->id]);
    $this->assertDatabaseHas("inscriptions", ["id" => $inscription->id]);
});

test("La liste des années indique le nombre d'inscrits", function () {
    $this->actingAs(utilisateurAnneeAvecRole());

    $anneeAvecInscrits = AnneeUniversitaire::factory()->create();
    Inscription::factory()->count(2)->create(["annee_universitaire_id" => $anneeAvecInscrits->id]);

    $this->get('/annee')
        ->assertOk()
        ->assertInertia(fn($page) => $page
            ->component('annee/Index')
            ->where('annees.data', fn($annees) => collect($annees)
                ->firstWhere('id', $anneeAvecInscrits->id)['nombre_inscrits'] === 2));
});

test("Un administrateur peut modifier une année", function () {
    $this->actingAs(utilisateurAnneeAvecRole());

    $annee = AnneeUniversitaire::factory()->create();

    $this->put("/annee/{$annee->id}/update", [
        "libelle" => "2025-2026",
        "date_debut" => "2025-01-01",
        "date_fin" => "2025-09-01",
    ])->assertRedirect(route('annee'));

    $this->assertDatabaseHas("annee_universitaires", [
        "id" => $annee->id,
        "libelle" => "2025-2026",
    ]);
});

test("Un utilisateur non administrateur ne peut ni consulter, ni créer, ni modifier, ni supprimer une année", function (RoleUser $role) {
    $this->actingAs(utilisateurAnneeAvecRole($role));

    $annee = AnneeUniversitaire::factory()->create(["libelle" => "2024-2025"]);

    $this->get('/annee')->assertForbidden();
    $this->get("/annee/{$annee->id}/edit")->assertForbidden();

    $this->post('/annee', [
        "libelle" => "2030-2031",
        "date_debut" => "01-09-2030",
        "date_fin" => "01-07-2031",
    ])->assertForbidden();

    $this->put("/annee/{$annee->id}/update", [
        "id" => $annee->id,
        "libelle" => "2099-2100",
        "date_debut" => "01-09-2099",
        "date_fin" => "01-07-2100",
    ])->assertForbidden();

    $this->delete("/annee/{$annee->id}/delete")->assertForbidden();

    $this->assertDatabaseMissing("annee_universitaires", ["libelle" => "2030-2031"]);
    $this->assertDatabaseHas("annee_universitaires", ["id" => $annee->id, "libelle" => "2024-2025"]);
})->with([
    'inspecteur pédagogique' => [RoleUser::INSPECTEUR_PEDAGOGIQUE],
    'secrétaire de scolarité' => [RoleUser::SCOLARITE],
    'comptable' => [RoleUser::COMPTABLE],
    'professeur' => [RoleUser::PROFESSEUR],
]);

test("Tout utilisateur connecté peut changer son année active", function (RoleUser $role) {
    $user = utilisateurAnneeAvecRole($role);
    $this->actingAs($user);

    $annee = AnneeUniversitaire::factory()->create();

    $this->put("/annee/{$annee->id}/change-annee")->assertRedirect(route('dashboard'));

    expect($user->fresh()->annee_active)->toEqual($annee->id);
})->with([
    'administrateur' => [RoleUser::ADMINISTRATEUR],
    'inspecteur pédagogique' => [RoleUser::INSPECTEUR_PEDAGOGIQUE],
    'secrétaire de scolarité' => [RoleUser::SCOLARITE],
    'comptable' => [RoleUser::COMPTABLE],
    'professeur' => [RoleUser::PROFESSEUR],
]);

test("Changer d'année vide le cache de l'année active de l'utilisateur", function () {
    $user = utilisateurAnneeAvecRole();
    $this->actingAs($user);

    $ancienne = AnneeUniversitaire::factory()->create();
    $nouvelle = AnneeUniversitaire::factory()->create();
    $user->update(["annee_active" => $ancienne->id]);

    $service = app(AnneeAcademiqueService::class);
    expect($service->getAnneeActive()->id)->toBe($ancienne->id);

    $this->put("/annee/{$nouvelle->id}/change-annee");

    expect($service->getAnneeActive()->id)->toBe($nouvelle->id);
});

test("Changer vers une année inexistante renvoie une erreur 404", function () {
    $user = utilisateurAnneeAvecRole();
    $this->actingAs($user);

    $this->put("/annee/999999/change-annee")->assertNotFound();

    expect($user->fresh()->annee_active)->toBeNull();
});

test("Le changement d'année n'est plus accessible en GET", function () {
    $this->actingAs(utilisateurAnneeAvecRole());
    $annee = AnneeUniversitaire::factory()->create();

    $this->get("/annee/{$annee->id}/change-annee")->assertStatus(405);
});

test("Un invité est redirigé vers la connexion pour changer l'année active", function () {
    // L'observer d'audit exige un utilisateur connecté pour créer l'année
    $this->actingAs(utilisateurAnneeAvecRole());
    $annee = AnneeUniversitaire::factory()->create();
    auth()->logout();

    $this->put("/annee/{$annee->id}/change-annee")->assertRedirect(route('login'));
});
