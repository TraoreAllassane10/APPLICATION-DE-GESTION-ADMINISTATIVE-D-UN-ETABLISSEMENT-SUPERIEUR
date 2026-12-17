<?php

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\Etudiant;
use App\Models\FraisConfiguration;
use App\Models\Inscription;
use App\Models\Niveau;
use App\Models\Paiement;
use App\Models\Scolarite;
use App\Models\User;
use App\Modules\Etudiant\Enums\StatutEtudiant;
use App\Modules\Inscription\Enums\TypeInscription;
use App\Modules\Scolarite\Enums\ScolariteType;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

const SCOLARITE_REFERENCE = 145000;
const FRAIS_ANNEXE_REFERENCE = 20000;

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Prépare les fixtures communes : un utilisateur Administrateur connecté (avant toute
 * création observée), une année, un étudiant Affecté, un niveau tarifé pour l'année
 * et les frais annexes de l'année.
 */
function inscriptionFixtures(): array
{
    $user = User::factory()->create();
    $user->assignRole(RoleUser::ADMINISTRATEUR->value);
    test()->actingAs($user);

    $annee    = AnneeUniversitaire::factory()->create();
    $etudiant = Etudiant::factory()->create(['statut' => StatutEtudiant::AFFECTE->value]);
    $niveau   = Niveau::factory()->create();

    Scolarite::factory()->create([
        'niveau_id' => $niveau->id,
        'annee_universitaire_id' => $annee->id,
        'type' => ScolariteType::AFFECTE->value,
        'montant' => SCOLARITE_REFERENCE,
    ]);

    FraisConfiguration::factory()->create([
        'annee_universitaire_id' => $annee->id,
        'montant' => FRAIS_ANNEXE_REFERENCE,
    ]);

    return [
        'user'      => $user,
        'etudiant'  => $etudiant,
        'annee'     => $annee,
        'niveau'    => $niveau,
        'base_data' => [
            'type_inscription' => TypeInscription::NOUVELLE->value,
            'etudiant_ip'      => $etudiant->ip,
            'annee_id'         => $annee->id,
            'niveaux'          => [$niveau->id],
        ],
    ];
}

// ─── Cas nominaux ─────────────────────────────────────────────────────────────

test('Inscription sans réduction', function () {
    $fixtures = inscriptionFixtures();

    $this->postJson('/inscriptions', $fixtures['base_data'])
        ->assertOk()
        ->assertJson(['success' => true]);

    $inscription = Inscription::first();
    expect($inscription->taux_reduction)->toBe(0)
        ->and($inscription->montant_reduction)->toBeNull()
        ->and($inscription->frais_annexe)->toBe(FRAIS_ANNEXE_REFERENCE)
        ->and($inscription->montant_scolarite)->toBe(SCOLARITE_REFERENCE)
        ->and($inscription->montant_total)->toBe(FRAIS_ANNEXE_REFERENCE + SCOLARITE_REFERENCE)
        ->and($inscription->niveaux()->pluck('niveaux.id')->all())->toBe([$fixtures['niveau']->id]);
});

test('Inscription avec réduction par taux', function () {
    $fixtures = inscriptionFixtures();

    $this->postJson('/inscriptions', array_merge($fixtures['base_data'], [
        'taux_reduction' => 20,
    ]))->assertOk();

    $inscription = Inscription::first();

    expect($inscription)->not->toBeNull()
        ->and($inscription->taux_reduction)->toBe(20)
        ->and($inscription->montant_reduction)->toBeNull()
        ->and($inscription->montant_scolarite)->toBe((int) round(SCOLARITE_REFERENCE * 0.80));
});

test('Inscription avec réduction par montant fixe', function () {
    $fixtures = inscriptionFixtures();

    $this->postJson('/inscriptions', array_merge($fixtures['base_data'], [
        'montant_reduction' => 10000,
    ]))->assertOk();

    $inscription = Inscription::first();

    expect($inscription)->not->toBeNull()
        ->and($inscription->montant_reduction)->toBe(10000)
        ->and($inscription->taux_reduction)->toBe(0)
        ->and($inscription->montant_scolarite)->toBe(SCOLARITE_REFERENCE - 10000);
});

// ─── Règle d'exclusivité taux / montant ───────────────────────────────────────

test('Saisie simultanée de taux et de montant est refusée', function () {
    $fixtures = inscriptionFixtures();

    $this->postJson('/inscriptions', array_merge($fixtures['base_data'], [
        'taux_reduction'    => 10,
        'montant_reduction' => 5000,
    ]))->assertStatus(422)->assertJsonValidationErrors('montant_reduction');

    $this->assertDatabaseCount('inscriptions', 0);
});

test('Un taux à 0 avec un montant de réduction est accepté', function () {
    $fixtures = inscriptionFixtures();

    $this->postJson('/inscriptions', array_merge($fixtures['base_data'], [
        'taux_reduction'    => 0,
        'montant_reduction' => 5000,
    ]))->assertOk();

    expect(Inscription::first()->montant_scolarite)->toBe(SCOLARITE_REFERENCE - 5000);
});

// ─── Valeurs invalides ────────────────────────────────────────────────────────

test('Taux de réduction supérieur à 100 est refusé', function () {
    $fixtures = inscriptionFixtures();

    $this->postJson('/inscriptions', array_merge($fixtures['base_data'], [
        'taux_reduction' => 150,
    ]))->assertStatus(422);

    $this->assertDatabaseCount('inscriptions', 0);
});

test('Taux de réduction négatif est refusé', function () {
    $fixtures = inscriptionFixtures();

    $this->postJson('/inscriptions', array_merge($fixtures['base_data'], [
        'taux_reduction' => -5,
    ]))->assertStatus(422);

    $this->assertDatabaseCount('inscriptions', 0);
});

test('Montant de réduction négatif est refusé', function () {
    $fixtures = inscriptionFixtures();

    $this->postJson('/inscriptions', array_merge($fixtures['base_data'], [
        'montant_reduction' => -1000,
    ]))->assertStatus(422);

    $this->assertDatabaseCount('inscriptions', 0);
});

// ─── Dépassement du montant de référence ──────────────────────────────────────

test('Montant de réduction supérieur à la scolarité est refusé avec un 422', function () {
    $fixtures = inscriptionFixtures();

    $this->postJson('/inscriptions', array_merge($fixtures['base_data'], [
        'montant_reduction' => SCOLARITE_REFERENCE + 1,
    ]))->assertStatus(422)->assertJsonValidationErrors('montant_reduction');

    $this->assertDatabaseCount('inscriptions', 0);
});

test('Un étudiant déjà inscrit pour l\'année est refusé', function () {
    $fixtures = inscriptionFixtures();

    $this->postJson('/inscriptions', $fixtures['base_data'])->assertOk();
    $this->postJson('/inscriptions', $fixtures['base_data'])
        ->assertStatus(422)
        ->assertJsonValidationErrors('etudiant_ip');

    $this->assertDatabaseCount('inscriptions', 1);
});

// ─── Filtrage des tarifs par année (B3) ───────────────────────────────────────

test('Seule la scolarité de l\'année de l\'inscription est prise en compte', function () {
    $fixtures = inscriptionFixtures();

    // Tarif du même niveau pour une autre année : ne doit pas être compté
    $autreAnnee = AnneeUniversitaire::factory()->create();
    Scolarite::factory()->create([
        'niveau_id' => $fixtures['niveau']->id,
        'annee_universitaire_id' => $autreAnnee->id,
        'type' => ScolariteType::AFFECTE->value,
        'montant' => 999000,
    ]);
    FraisConfiguration::factory()->create([
        'annee_universitaire_id' => $autreAnnee->id,
        'montant' => 77000,
    ]);

    $this->postJson('/inscriptions', $fixtures['base_data'])->assertOk();

    $inscription = Inscription::first();
    expect($inscription->montant_scolarite)->toBe(SCOLARITE_REFERENCE)
        ->and($inscription->frais_annexe)->toBe(FRAIS_ANNEXE_REFERENCE);
});

test('L\'inscription est refusée si le niveau n\'a pas de scolarité pour l\'année', function () {
    $fixtures = inscriptionFixtures();

    $autreAnnee = AnneeUniversitaire::factory()->create();
    FraisConfiguration::factory()->create(['annee_universitaire_id' => $autreAnnee->id]);

    $this->postJson('/inscriptions', array_merge($fixtures['base_data'], [
        'annee_id' => $autreAnnee->id,
    ]))->assertStatus(422)->assertJsonValidationErrors('niveaux');

    $this->assertDatabaseCount('inscriptions', 0);
});

test('L\'inscription est refusée sans frais annexes pour l\'année', function () {
    $fixtures = inscriptionFixtures();

    $autreAnnee = AnneeUniversitaire::factory()->create();
    Scolarite::factory()->create([
        'niveau_id' => $fixtures['niveau']->id,
        'annee_universitaire_id' => $autreAnnee->id,
        'type' => ScolariteType::AFFECTE->value,
    ]);

    $this->postJson('/inscriptions', array_merge($fixtures['base_data'], [
        'annee_id' => $autreAnnee->id,
    ]))->assertStatus(422)->assertJsonValidationErrors('annee_id');

    $this->assertDatabaseCount('inscriptions', 0);
});

// ─── Modification (B6, B7 non appliquée) ─────────────────────────────────────

test('La modification d\'une inscription recalcule les montants et conserve les frais annexes', function () {
    $fixtures = inscriptionFixtures();
    $this->postJson('/inscriptions', $fixtures['base_data'])->assertOk();
    $inscription = Inscription::first();

    $this->putJson("/inscriptions/{$inscription->id}/update", [
        'annee_id' => $fixtures['annee']->id,
        'niveaux' => [$fixtures['niveau']->id],
        'type_inscription' => TypeInscription::NOUVELLE->value,
        'taux_reduction' => 50,
    ])->assertOk()->assertJson(['success' => true]);

    $inscription->refresh();
    expect($inscription->montant_scolarite)->toBe((int) round(SCOLARITE_REFERENCE / 2))
        ->and($inscription->montant_total)->toBe(FRAIS_ANNEXE_REFERENCE + (int) round(SCOLARITE_REFERENCE / 2));
});

test('Une modification refusée par le service renvoie une erreur et non un succès', function () {
    $fixtures = inscriptionFixtures();
    $this->postJson('/inscriptions', $fixtures['base_data'])->assertOk();
    $inscription = Inscription::first();

    // Niveau sans scolarité pour l'année
    $niveauSansTarif = Niveau::factory()->create();

    $this->putJson("/inscriptions/{$inscription->id}/update", [
        'annee_id' => $fixtures['annee']->id,
        'niveaux' => [$niveauSansTarif->id],
        'type_inscription' => TypeInscription::NOUVELLE->value,
    ])->assertStatus(422)->assertJsonValidationErrors('niveaux');

    // Rien n'a changé : ni les montants ni les niveaux
    $inscription->refresh();
    expect($inscription->montant_total)->toBe(FRAIS_ANNEXE_REFERENCE + SCOLARITE_REFERENCE)
        ->and($inscription->niveaux()->pluck('niveaux.id')->all())->toBe([$fixtures['niveau']->id]);
});

test('La modification reste permise même si le total devient inférieur au déjà payé', function () {
    $fixtures = inscriptionFixtures();
    $this->postJson('/inscriptions', $fixtures['base_data'])->assertOk();
    $inscription = Inscription::first();

    Paiement::create([
        'reference' => 'REF-001',
        'date_paiement' => now(),
        'methode_paiement' => 'ESPECES',
        'montant' => 150000,
        'receveur_id' => $fixtures['user']->id,
        'nom_receveur' => $fixtures['user']->name,
        'inscription_id' => $inscription->id,
    ]);

    $this->putJson("/inscriptions/{$inscription->id}/update", [
        'annee_id' => $fixtures['annee']->id,
        'niveaux' => [$fixtures['niveau']->id],
        'type_inscription' => TypeInscription::NOUVELLE->value,
        'taux_reduction' => 100,
    ])->assertOk();

    expect($inscription->refresh()->montant_total)->toBe(FRAIS_ANNEXE_REFERENCE);
});

// ─── Compatibilité inscriptions existantes ────────────────────────────────────

test('Une inscription existante sans montant_reduction reste valide', function () {
    $fixtures = inscriptionFixtures();

    $this->postJson('/inscriptions', array_merge($fixtures['base_data'], [
        'taux_reduction' => 0,
    ]))->assertOk();

    $inscription = Inscription::first();

    expect($inscription)->not->toBeNull()
        ->and($inscription->montant_reduction)->toBeNull()
        ->and($inscription->taux_reduction)->toBe(0);
});

// ─── Recherche des étudiants à inscrire (page de création) ────────────────────

/**
 * Ouvre la page de création avec une recherche, puis fait le rechargement partiel
 * "only: ['etudiants']" comme le front, et passe la page rechargée au callback.
 */
function rechercherEtudiants(string $recherche, Closure $assertions): void
{
    test()->get('/inscriptions/create?recherche='.urlencode($recherche))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->reloadOnly('etudiants', $assertions));
}

test('La page de création ne charge aucun étudiant à l\'ouverture', function () {
    inscriptionFixtures();

    $this->get('/inscriptions/create')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('inscription/Create')
            ->missing('etudiants'));
});

test('La recherche exclut les étudiants déjà inscrits sur l\'année de travail', function () {
    $fixtures = inscriptionFixtures();
    $fixtures['etudiant']->update(['nom' => 'Zorobabel', 'prenom' => 'Inscrit']);
    Etudiant::factory()->create(['ip' => 'IP-LIBRE', 'nom' => 'Zorobabel', 'prenom' => 'Libre']);

    $this->postJson('/inscriptions', $fixtures['base_data'])->assertOk();

    rechercherEtudiants('zorobabel', fn ($page) => $page
        ->has('etudiants', 1)
        ->where('etudiants.0.ip', 'IP-LIBRE'));
});

test('La recherche porte sur le nom, le prénom, l\'IP et l\'identifiant permanent', function () {
    inscriptionFixtures();
    Etudiant::factory()->create([
        'ip' => 'IP-XQ-0001',
        'identifiant_permanent' => 'IDP-77881',
        'nom' => 'Zorobabel',
        'prenom' => 'Quentinette',
    ]);

    foreach (['zorob', 'quentinet', 'xq-0001', '77881', 'quentinette zorobabel'] as $recherche) {
        rechercherEtudiants($recherche, fn ($page) => $page
            ->has('etudiants', 1)
            ->where('etudiants.0.ip', 'IP-XQ-0001'));
    }

    // Tous les mots doivent correspondre
    rechercherEtudiants('zorobabel inconnu', fn ($page) => $page->has('etudiants', 0));
});

test('Une recherche de moins de 2 caractères ne renvoie aucun étudiant', function () {
    inscriptionFixtures();
    Etudiant::factory()->create(['nom' => 'Zorobabel']);

    rechercherEtudiants('z', fn ($page) => $page->has('etudiants', 0));
});

test('La recherche renvoie au plus 15 étudiants avec les seules colonnes utiles', function () {
    inscriptionFixtures();
    foreach (range(1, 20) as $i) {
        Etudiant::factory()->create(['ip' => "IP-Z-{$i}", 'nom' => 'Zorobabel']);
    }

    rechercherEtudiants('zorobabel', fn ($page) => $page
        ->has('etudiants', 15)
        // Le callback strict échoue si une autre colonne (contacts, pièce…) est présente
        ->has('etudiants.0', fn ($etudiant) => $etudiant
            ->has('ip')
            ->has('identifiant_permanent')
            ->has('nom')
            ->has('prenom')));
});

// ─── Présélection depuis le dossier étudiant ──────────────────────────────────

test('L\'étudiant passé dans l\'URL est présélectionné s\'il n\'est pas inscrit', function () {
    $fixtures = inscriptionFixtures();
    $ip = $fixtures['etudiant']->ip;

    $this->get('/inscriptions/create?etudiant='.urlencode($ip))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->missing('etudiants')
            ->has('etudiantSelectionne', fn ($etudiant) => $etudiant
                ->where('ip', $ip)
                ->has('identifiant_permanent')
                ->has('nom')
                ->has('prenom')));
});

test('L\'étudiant passé dans l\'URL n\'est pas présélectionné s\'il est déjà inscrit ou inexistant', function () {
    $fixtures = inscriptionFixtures();
    $this->postJson('/inscriptions', $fixtures['base_data'])->assertOk();

    foreach ([$fixtures['etudiant']->ip, 'IP-INEXISTANTE'] as $ip) {
        $this->get('/inscriptions/create?etudiant='.urlencode($ip))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('etudiantSelectionne', null));
    }
});

test('Sans étudiant dans l\'URL, aucun étudiant n\'est présélectionné', function () {
    inscriptionFixtures();

    $this->get('/inscriptions/create')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('etudiantSelectionne', null));
});
