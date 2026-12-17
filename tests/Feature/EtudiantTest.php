<?php

use App\Enums\RoleUser;
use App\Enums\StatutEtudiant;
use App\Models\AnneeUniversitaire;
use App\Models\Etudiant;
use App\Models\Inscription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    // Une année de travail est requise (middleware annee.requise) ;
    // l'observer d'audit exige un utilisateur connecté pour créer l'année
    $this->actingAs(utilisateurEtudiantAvecRole());
    AnneeUniversitaire::factory()->create();
});

// Crée un utilisateur avec le rôle donné (Administrateur par défaut)
function utilisateurEtudiantAvecRole(RoleUser $role = RoleUser::ADMINISTRATEUR): User
{
    $user = User::factory()->create();
    $user->assignRole($role->value);

    return $user;
}

test('Un administrateur peut creer un etudiant', function () {
    $this->actingAs(utilisateurEtudiantAvecRole());

    $data = [
        "ip" => strtoupper(Str::random(10)),

        "civilite" => "M.",
        "genre" => 'Masculin',

        "nom" => "Traore",
        "prenom" => "Allassane",

        "date_naissance" => "04/08/2004",

        "lieu_naissance" => "Daloa",

        "nationnalite" => "Ivoirienne",

        "statut" => StatutEtudiant::AFFECTE->value,

    ];

    $response = $this->post("/etudiants", $data);

    $response->assertStatus(200);

    $this->assertDatabaseCount("etudiants", 1);
});

test("Un administrateur peut modifier un etudiant", function () {
    $this->actingAs(utilisateurEtudiantAvecRole());

    $etudiant = Etudiant::factory()->create();

    $data = [
        "ip" => $etudiant->ip,
        "civilite" => "M.",
        "genre" => 'Masculin',

        "nom" => "Traore",
        "prenom" => "Allassane",

        "date_naissance" => "04/08/2004",

        "lieu_naissance" => "Daloa",

        "nationnalite" => "Ivoirienne",

        "statut" => StatutEtudiant::AFFECTE->value,

    ];

    $response = $this->put("/etudiants/{$etudiant->ip}/update", $data, [
        "accept" => "application/json"
    ]);

    $this->assertDatabaseHas("etudiants", [
        "ip" => $etudiant->ip,
        "nom" => "Traore",
        "prenom" => "Allassane"
    ]);
});

test("La secrétaire de scolarité peut consulter la liste des étudiants", function () {
    $this->actingAs(utilisateurEtudiantAvecRole(RoleUser::SCOLARITE));

    $this->get('/etudiants')->assertOk();
});

test("L'administrateur peut consulter la liste des étudiants", function () {
    $this->actingAs(utilisateurEtudiantAvecRole());

    $this->get('/etudiants')->assertOk();
});

test("La secrétaire de scolarité peut supprimer un étudiant", function () {
    $this->actingAs(utilisateurEtudiantAvecRole(RoleUser::SCOLARITE));
    $etudiant = Etudiant::factory()->create();

    $this->delete("/etudiants/{$etudiant->ip}/delete", [], ['accept' => 'application/json'])
        ->assertSuccessful();

    $this->assertDatabaseMissing('etudiants', ['ip' => $etudiant->ip]);
});

test("Un utilisateur sans rôle autorisé ne peut ni consulter, ni créer, ni modifier, ni supprimer un étudiant", function (?RoleUser $role) {
    $user = User::factory()->create();
    if ($role) {
        $user->assignRole($role->value);
    }
    $this->actingAs($user);

    $etudiant = Etudiant::factory()->create();

    $this->get('/etudiants')->assertForbidden();
    $this->get('/etudiants/create')->assertForbidden();
    $this->get("/etudiants/{$etudiant->ip}/show")->assertForbidden();
    $this->get("/etudiants/{$etudiant->ip}/edit")->assertForbidden();
    $this->get("/etudiants/{$etudiant->ip}/fiche")->assertForbidden();
    $this->get("/etudiants/{$etudiant->ip}/certificat-scolarite")->assertForbidden();
    $this->post('/etudiants', ['nom' => 'Test'])->assertForbidden();
    $this->put("/etudiants/{$etudiant->ip}/update", ['nom' => 'Test'])->assertForbidden();
    $this->delete("/etudiants/{$etudiant->ip}/delete")->assertForbidden();

    $this->assertDatabaseHas('etudiants', ['ip' => $etudiant->ip]);
})->with([
    'comptable' => [RoleUser::COMPTABLE],
    'inspecteur pédagogique' => [RoleUser::INSPECTEUR_PEDAGOGIQUE],
    'professeur' => [RoleUser::PROFESSEUR],
    'sans rôle' => [null],
]);

test("Un visiteur non connecté est redirigé vers la connexion", function () {
    // Le beforeEach connecte un utilisateur pour créer l'année : on repart en invité
    $this->app['auth']->forgetGuards();

    $this->get('/etudiants')->assertRedirect('/login');
});

// ─── IP générée (B19) ─────────────────────────────────────────────────────────

test("Sans IP saisie, deux étudiants créés dans la même seconde reçoivent des IP uniques", function () {
    $this->actingAs(utilisateurEtudiantAvecRole());
    $this->freezeTime();

    $data = [
        "civilite" => "M.",
        "genre" => 'Masculin',
        "nom" => "Kone",
        "prenom" => "Awa",
        "date_naissance" => "04/08/2004",
        "lieu_naissance" => "Daloa",
        "nationnalite" => "Ivoirienne",
        "statut" => StatutEtudiant::AFFECTE->value,
    ];

    $this->post("/etudiants", $data)->assertOk();
    $this->post("/etudiants", array_merge($data, ["prenom" => "Ali"]))->assertOk();

    $ips = Etudiant::pluck('ip');

    expect($ips)->toHaveCount(2)
        ->and($ips->unique())->toHaveCount(2)
        ->and($ips->every(fn ($ip) => preg_match('/^ETU-' . now()->format('Ymd') . '-[A-Z0-9]{6}$/', $ip) === 1))->toBeTrue();
});

// ─── Bouton « Inscrire » du dossier étudiant ──────────────────────────────────

test("Le dossier indique qu'un étudiant sans inscription sur l'année de travail peut être inscrit", function () {
    $etudiant = Etudiant::factory()->create();

    $this->get("/etudiants/{$etudiant->ip}/show")
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('estInscritAnneeActive', false));
});

test("Le dossier indique qu'un étudiant est déjà inscrit sur l'année de travail", function () {
    $etudiant = Etudiant::factory()->create();
    Inscription::factory()->create([
        'etudiant_ip' => $etudiant->ip,
        'annee_universitaire_id' => AnneeUniversitaire::first()->id,
    ]);

    $this->get("/etudiants/{$etudiant->ip}/show")
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('estInscritAnneeActive', true));
});
