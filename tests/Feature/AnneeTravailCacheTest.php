<?php

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\Cours;
use App\Models\Enseignement;
use App\Models\Inscription;
use App\Models\Niveau;
use App\Models\Paiement;
use App\Models\PeriodeAcademique;
use App\Models\Professeur;
use App\Models\User;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use App\Modules\Enseignement\Services\EnseignementService;
use App\Modules\Niveau\Services\NiveauService;
use App\Modules\PeriodeAcademique\Services\PeriodeAcademiqueService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    // Les observers d'audit exigent un utilisateur connecté pour créer les années
    $this->admin = User::factory()->create();
    $this->admin->assignRole(RoleUser::ADMINISTRATEUR->value);
    $this->actingAs($this->admin);

    $this->anneeA = AnneeUniversitaire::create(['libelle' => '2024-2025', 'date_debut' => '2024-10-01', 'date_fin' => '2025-07-31']);
    $this->anneeB = AnneeUniversitaire::create(['libelle' => '2025-2026', 'date_debut' => '2025-10-01', 'date_fin' => '2026-07-31']);

    $this->admin->update(['annee_active' => $this->anneeA->id]);
});

// Crée un utilisateur avec un rôle et une année de travail
function utilisateurSurAnnee(RoleUser $role, ?AnneeUniversitaire $annee): User
{
    $user = User::factory()->create(['annee_active' => $annee?->id]);
    $user->assignRole($role->value);

    return $user;
}

function inscrireDansNiveau(Niveau $niveau, AnneeUniversitaire $annee): Inscription
{
    $inscription = Inscription::factory()->create(['annee_universitaire_id' => $annee->id]);
    $inscription->niveaux()->attach($niveau->id);

    return $inscription;
}

test('Modifier une année est visible immédiatement par les autres utilisateurs', function () {
    $comptable = utilisateurSurAnnee(RoleUser::COMPTABLE, $this->anneeA);
    $service = app(AnneeAcademiqueService::class);

    $this->actingAs($comptable);
    expect($service->getAnneeActive()->libelle)->toBe('2024-2025');

    $this->actingAs($this->admin)
        ->put("annee/{$this->anneeA->id}/update", [
            'libelle' => '2024-2025 bis',
            'date_debut' => '2024-10-01',
            'date_fin' => '2025-07-31',
        ])->assertSessionHasNoErrors();

    $this->actingAs($comptable);
    expect($service->getAnneeActive()->libelle)->toBe('2024-2025 bis');
});

test("Supprimer une année repositionne les autres utilisateurs sur l'année la plus récente", function () {
    $anneeVide = AnneeUniversitaire::create(['libelle' => '2023-2024', 'date_debut' => '2023-10-01', 'date_fin' => '2024-07-31']);
    $comptable = utilisateurSurAnnee(RoleUser::COMPTABLE, $anneeVide);
    $service = app(AnneeAcademiqueService::class);

    $this->actingAs($comptable);
    expect($service->getAnneeActive()->id)->toBe($anneeVide->id);

    $this->actingAs($this->admin)->delete("annee/{$anneeVide->id}/delete")->assertSessionHasNoErrors();

    $this->actingAs($comptable->fresh());
    expect($service->getAnneeActive()->id)->toBe($this->anneeB->id);
});

test('Chaque utilisateur voit les périodes de son année de travail', function () {
    PeriodeAcademique::create(['libelle' => 'S1 A', 'date_debut' => '2024-10-01', 'date_fin' => '2025-02-28', 'annee_universitaire_id' => $this->anneeA->id]);
    PeriodeAcademique::create(['libelle' => 'S1 B', 'date_debut' => '2025-10-01', 'date_fin' => '2026-02-28', 'annee_universitaire_id' => $this->anneeB->id]);

    $inspecteurA = utilisateurSurAnnee(RoleUser::INSPECTEUR_PEDAGOGIQUE, $this->anneeA);
    $inspecteurB = utilisateurSurAnnee(RoleUser::INSPECTEUR_PEDAGOGIQUE, $this->anneeB);
    $service = app(PeriodeAcademiqueService::class);

    $this->actingAs($inspecteurA);
    expect($service->all()->pluck('libelle')->all())->toBe(['S1 A']);

    $this->actingAs($inspecteurB);
    expect($service->all()->pluck('libelle')->all())->toBe(['S1 B']);

    // Une nouvelle période est visible immédiatement
    $service->create(['libelle' => 'S2 B', 'date_debut' => '2026-03-01', 'date_fin' => '2026-07-31']);
    expect($service->all()->pluck('libelle')->sort()->values()->all())->toBe(['S1 B', 'S2 B']);
});

test("La liste des niveaux compte les inscrits de l'année de travail et reste à jour", function () {
    $niveau = Niveau::factory()->create();
    inscrireDansNiveau($niveau, $this->anneeA);
    inscrireDansNiveau($niveau, $this->anneeB);
    inscrireDansNiveau($niveau, $this->anneeB);

    $service = app(NiveauService::class);

    $this->actingAs(utilisateurSurAnnee(RoleUser::SCOLARITE, $this->anneeA));
    expect($service->getAllNiveaux()->firstWhere('id', $niveau->id)->inscriptions_count)->toBe(1);

    $this->actingAs(utilisateurSurAnnee(RoleUser::SCOLARITE, $this->anneeB));
    expect($service->getAllNiveaux()->firstWhere('id', $niveau->id)->inscriptions_count)->toBe(2);

    inscrireDansNiveau($niveau, $this->anneeB);
    expect($service->getAllNiveaux()->firstWhere('id', $niveau->id)->inscriptions_count)->toBe(3);
});

test("La liste des enseignements est limitée à l'année de travail", function () {
    $professeur = Professeur::factory()->create();
    $ensA = Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => $professeur->id,
        'annee_universitaire_id' => $this->anneeA->id,
    ]);
    $ensB = Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => $professeur->id,
        'annee_universitaire_id' => $this->anneeB->id,
    ]);

    $service = app(EnseignementService::class);

    $this->actingAs(utilisateurSurAnnee(RoleUser::INSPECTEUR_PEDAGOGIQUE, $this->anneeA));
    expect($service->getEnseignements()->pluck('id')->all())->toBe([$ensA->id]);

    $this->actingAs(utilisateurSurAnnee(RoleUser::INSPECTEUR_PEDAGOGIQUE, $this->anneeB));
    expect($service->getEnseignements()->pluck('id')->all())->toBe([$ensB->id]);
});

test('Renommer un cours est visible immédiatement dans la liste des enseignements', function () {
    $cours = Cours::factory()->create(['nom' => 'Algorithmique']);
    Enseignement::factory()->create([
        'cours_id' => $cours->id,
        'professeur_id' => Professeur::factory()->create()->id,
        'annee_universitaire_id' => $this->anneeA->id,
    ]);

    $service = app(EnseignementService::class);
    expect($service->getEnseignements()->first()->cours->nom)->toBe('Algorithmique');

    $cours->update(['nom' => 'Algorithmique avancée']);

    expect($service->getEnseignements()->first()->cours->nom)->toBe('Algorithmique avancée');
});

test("Le dashboard affiche les inscrits et les derniers paiements de l'année de travail", function () {
    $niveau = Niveau::factory()->create();
    $inscriptionA = inscrireDansNiveau($niveau, $this->anneeA);
    inscrireDansNiveau($niveau, $this->anneeB);
    inscrireDansNiveau($niveau, $this->anneeB);

    $inscriptionB = Inscription::where('annee_universitaire_id', $this->anneeB->id)->first();

    foreach ([[$inscriptionA, 'REF-A'], [$inscriptionB, 'REF-B']] as [$inscription, $reference]) {
        Paiement::create([
            'reference' => $reference,
            'date_paiement' => '2025-11-01',
            'methode_paiement' => 'ESPECES',
            'montant' => 10000,
            'nom_receveur' => $this->admin->name,
            'receveur_id' => $this->admin->id,
            'inscription_id' => $inscription->id,
        ]);
    }

    $this->actingAs(utilisateurSurAnnee(RoleUser::COMPTABLE, $this->anneeA))
        ->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('stats_globales.totalInscriptions', 1)
            ->has('derniers_paiements', 1)
            ->where('derniers_paiements.0.reference', 'REF-A'));

    $this->actingAs(utilisateurSurAnnee(RoleUser::COMPTABLE, $this->anneeB))
        ->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('stats_globales.totalInscriptions', 2)
            ->has('derniers_paiements', 1)
            ->where('derniers_paiements.0.reference', 'REF-B'));
});

test("Sans aucune année, l'administrateur est redirigé vers la gestion des années", function () {
    AnneeUniversitaire::query()->delete();
    $this->admin->refresh();

    $this->get('/dashboard')->assertRedirect('/annee');
    $this->get('/annee')->assertOk();
    $this->get('/configurations')->assertOk();
});

test('Sans aucune année, les autres rôles reçoivent une erreur 409', function () {
    AnneeUniversitaire::query()->delete();
    $secretaire = utilisateurSurAnnee(RoleUser::SCOLARITE, null);

    $this->actingAs($secretaire);
    $this->get('/dashboard')->assertStatus(409);
    $this->get('/etudiants')->assertStatus(409);
    $this->getJson('/notifications/dernieres')->assertOk();
});

test("Sans aucune année, une requête JSON de l'administrateur reçoit une erreur 409 et non une redirection", function () {
    AnneeUniversitaire::query()->delete();
    $this->admin->refresh();

    $this->getJson('/dashboard')->assertStatus(409);
});

test("Un utilisateur sans année de travail est positionné sur l'année la plus récente", function () {
    $comptable = utilisateurSurAnnee(RoleUser::COMPTABLE, null);

    $this->actingAs($comptable)->get('/dashboard')->assertOk();

    expect($comptable->fresh()->annee_active)->toBe($this->anneeB->id);
});

test("La colonne estActive n'existe plus", function () {
    expect(Schema::hasColumn('annee_universitaires', 'estActive'))->toBeFalse();
});
