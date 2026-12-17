<?php

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\Bulletin;
use App\Models\Cours;
use App\Models\Enseignement;
use App\Models\Evaluation;
use App\Models\Inscription;
use App\Models\Moyenne;
use App\Models\Niveau;
use App\Models\Note;
use App\Models\PeriodeAcademique;
use App\Models\Professeur;
use App\Models\User;
use App\Modules\Moyenne\Services\MoyenneService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    Notification::fake();

    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    $user = User::factory()->create();
    $user->assignRole(RoleUser::INSPECTEUR_PEDAGOGIQUE->value);
    $this->actingAs($user);

    // Une classe, un enseignement, une période et deux inscrits de l'année
    $this->annee = AnneeUniversitaire::factory()->create();
    $this->periode = PeriodeAcademique::create([
        'libelle' => 'Semestre 1',
        'date_debut' => '2025-09-01',
        'date_fin' => '2026-01-31',
        'annee_universitaire_id' => $this->annee->id,
    ]);
    $this->niveau = Niveau::factory()->create();
    $this->enseignement = Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => Professeur::factory()->create()->id,
        'annee_universitaire_id' => $this->annee->id,
    ]);
    $this->niveau->enseignements()->attach($this->enseignement->id, ['coefficient' => 2]);

    $this->inscritA = Inscription::factory()->create(['annee_universitaire_id' => $this->annee->id]);
    $this->inscritB = Inscription::factory()->create(['annee_universitaire_id' => $this->annee->id]);
    $this->inscritA->niveaux()->attach($this->niveau->id);
    $this->inscritB->niveaux()->attach($this->niveau->id);
});

function creerEvaluation(array $attributs = []): Evaluation
{
    return Evaluation::create(array_merge([
        'enseignement_id' => test()->enseignement->id,
        'periode_academique_id' => test()->periode->id,
        'type' => 'Devoir',
        'titre' => 'Devoir 1',
        'date' => '2025-10-15',
        'note_maximale' => 20,
        'coefficient' => 1,
    ], $attributs));
}

function moyenneDe(Inscription $inscription): ?Moyenne
{
    return Moyenne::where('inscription_id', $inscription->id)
        ->where('enseignement_id', test()->enseignement->id)
        ->where('periode_academique_id', test()->periode->id)
        ->first();
}

function saisirNotes(Evaluation $evaluation, array $notes)
{
    return test()->putJson('/notes/update', [
        'evaluation_id' => $evaluation->id,
        'notes' => $notes,
    ]);
}

test('La saisie des notes enregistre un 0 et le compte dans la moyenne', function () {
    $evaluation = creerEvaluation(['coefficient' => 2]);

    saisirNotes($evaluation, [
        ['inscription_id' => $this->inscritA->id, 'valeur' => 0, 'est_absent' => false],
        ['inscription_id' => $this->inscritB->id, 'valeur' => 16, 'est_absent' => false],
    ])->assertOk()->assertJson(['success' => true]);

    $noteA = Note::where('inscription_id', $this->inscritA->id)->first();
    expect($noteA->valeur)->not->toBeNull()
        ->and((float) $noteA->valeur)->toBe(0.0)
        ->and((float) Note::where('inscription_id', $this->inscritB->id)->first()->valeur)->toBe(32.0);

    expect(moyenneDe($this->inscritA)->valeur)->not->toBeNull()
        ->and((float) moyenneDe($this->inscritA)->valeur)->toBe(0.0)
        ->and((float) moyenneDe($this->inscritB)->valeur)->toBe(16.0);
});

test('Une absence et une note non saisie sont enregistrées à null et exclues de la moyenne', function () {
    $devoir = creerEvaluation();
    $examen = creerEvaluation(['titre' => 'Examen', 'type' => 'Examen']);

    saisirNotes($devoir, [
        ['inscription_id' => $this->inscritA->id, 'valeur' => 12, 'est_absent' => false],
        ['inscription_id' => $this->inscritB->id, 'valeur' => 14, 'est_absent' => false],
    ])->assertOk();

    saisirNotes($examen, [
        ['inscription_id' => $this->inscritA->id, 'valeur' => null, 'est_absent' => true],
        ['inscription_id' => $this->inscritB->id, 'valeur' => null, 'est_absent' => false],
    ])->assertOk();

    expect(Note::where('evaluation_id', $examen->id)->whereNotNull('valeur')->count())->toBe(0)
        ->and((float) moyenneDe($this->inscritA)->valeur)->toBe(12.0)
        ->and((float) moyenneDe($this->inscritB)->valeur)->toBe(14.0);
});

test('Une note supérieure au barème de l\'évaluation est refusée', function () {
    $evaluation = creerEvaluation(['note_maximale' => 10]);

    saisirNotes($evaluation, [
        ['inscription_id' => $this->inscritA->id, 'valeur' => 12, 'est_absent' => false],
    ])->assertStatus(422)->assertJsonValidationErrors(['notes.0.valeur']);

    expect(Note::count())->toBe(0);
});

test('Une note pour un étudiant inscrit une autre année est refusée', function () {
    $evaluation = creerEvaluation();

    $autreAnnee = AnneeUniversitaire::factory()->create();
    $ancienInscrit = Inscription::factory()->create(['annee_universitaire_id' => $autreAnnee->id]);
    $ancienInscrit->niveaux()->attach($this->niveau->id);

    saisirNotes($evaluation, [
        ['inscription_id' => $this->inscritA->id, 'valeur' => 12, 'est_absent' => false],
        ['inscription_id' => $ancienInscrit->id, 'valeur' => 15, 'est_absent' => false],
    ])->assertStatus(422)->assertJsonValidationErrors(['notes.1.inscription_id']);

    expect(Note::count())->toBe(0);
});

test('Le recalcul ne concerne que les inscrits de l\'année de la période', function () {
    $evaluation = creerEvaluation();

    $autreAnnee = AnneeUniversitaire::factory()->create();
    $ancienInscrit = Inscription::factory()->create(['annee_universitaire_id' => $autreAnnee->id]);
    $ancienInscrit->niveaux()->attach($this->niveau->id);

    saisirNotes($evaluation, [
        ['inscription_id' => $this->inscritA->id, 'valeur' => 12, 'est_absent' => false],
    ])->assertOk();

    expect(Moyenne::where('inscription_id', $ancienInscrit->id)->exists())->toBeFalse()
        ->and(Moyenne::count())->toBe(2);
});

// Décision du propriétaire (17/12/2026) : après publication du bulletin, les notes de l'étudiant sont figées
test('Après publication du bulletin, la note est figée et la moyenne inchangée', function () {
    $evaluation = creerEvaluation();

    saisirNotes($evaluation, [
        ['inscription_id' => $this->inscritA->id, 'valeur' => 10, 'est_absent' => false],
        ['inscription_id' => $this->inscritB->id, 'valeur' => 10, 'est_absent' => false],
    ])->assertOk();

    Bulletin::create([
        'inscription_id' => $this->inscritA->id,
        'periode_academique_id' => $this->periode->id,
        'statut' => 'PUBLIE',
    ]);

    // Modifier la note de l'étudiant au bulletin publié : refusé
    saisirNotes($evaluation, [
        ['inscription_id' => $this->inscritA->id, 'valeur' => 18, 'est_absent' => false],
        ['inscription_id' => $this->inscritB->id, 'valeur' => 18, 'est_absent' => false],
    ])->assertStatus(422)->assertJsonValidationErrors(['notes']);

    // Sa note renvoyée inchangée n'empêche pas de modifier celle des autres
    saisirNotes($evaluation, [
        ['inscription_id' => $this->inscritA->id, 'valeur' => 10, 'est_absent' => false],
        ['inscription_id' => $this->inscritB->id, 'valeur' => 18, 'est_absent' => false],
    ])->assertOk();

    expect((float) moyenneDe($this->inscritA)->valeur)->toBe(10.0)
        ->and((float) moyenneDe($this->inscritB)->valeur)->toBe(18.0);
});

test('Modifier le coefficient d\'une évaluation recalcule les notes et les moyennes', function () {
    $devoir = creerEvaluation(['coefficient' => 1]);
    $examen = creerEvaluation(['titre' => 'Examen', 'type' => 'Examen', 'coefficient' => 1]);

    saisirNotes($devoir, [['inscription_id' => $this->inscritA->id, 'valeur' => 10, 'est_absent' => false]])->assertOk();
    saisirNotes($examen, [['inscription_id' => $this->inscritA->id, 'valeur' => 16, 'est_absent' => false]])->assertOk();

    expect((float) moyenneDe($this->inscritA)->valeur)->toBe(13.0);

    // Examen coefficient 3 : (10 + 16 × 3) / 4 = 14,5
    $this->putJson("/evaluations/{$examen->id}/update", [
        'titre' => 'Examen',
        'type' => 'Examen',
        'date' => '2025-12-15',
        'coefficient' => 3,
        'note_maximale' => 20,
    ])->assertRedirect(route('evaluations')); // formulaire <Form> d'Inertia : redirection vers la liste

    expect((float) Note::where('evaluation_id', $examen->id)->first()->valeur)->toBe(48.0)
        ->and((float) moyenneDe($this->inscritA)->valeur)->toBe(14.5);
});

test('Passer le barème à /10 est refusé si une note saisie dépasse 10', function () {
    $evaluation = creerEvaluation(['coefficient' => 2]);

    saisirNotes($evaluation, [['inscription_id' => $this->inscritA->id, 'valeur' => 15, 'est_absent' => false]])->assertOk();

    $this->putJson("/evaluations/{$evaluation->id}/update", [
        'titre' => 'Devoir 1',
        'type' => 'Devoir',
        'date' => '2025-10-15',
        'coefficient' => 2,
        'note_maximale' => 10,
    ])->assertStatus(422)->assertJsonValidationErrors(['formulaire']); // erreur métier affichée en toast

    expect($evaluation->fresh()->note_maximale)->toBe(20);
});

test('Une note maximale autre que 10 ou 20 est refusée', function () {
    $evaluation = creerEvaluation();

    $this->putJson("/evaluations/{$evaluation->id}/update", [
        'titre' => 'Devoir 1',
        'type' => 'Devoir',
        'date' => '2025-10-15',
        'coefficient' => 1,
        'note_maximale' => 15,
    ])->assertStatus(422)->assertJsonValidationErrors(['note_maximale']);
});

test('Supprimer une évaluation recalcule les moyennes', function () {
    $devoir = creerEvaluation();
    $examen = creerEvaluation(['titre' => 'Examen', 'type' => 'Examen']);

    saisirNotes($devoir, [['inscription_id' => $this->inscritA->id, 'valeur' => 8, 'est_absent' => false]])->assertOk();
    saisirNotes($examen, [['inscription_id' => $this->inscritA->id, 'valeur' => 16, 'est_absent' => false]])->assertOk();

    expect((float) moyenneDe($this->inscritA)->valeur)->toBe(12.0);

    $this->deleteJson("/evaluations/{$examen->id}/delete")->assertOk();

    expect((float) moyenneDe($this->inscritA)->valeur)->toBe(8.0);
});

test('La liste des moyennes affiche les 0 et ne plante pas sans moyenne enregistrée', function () {
    $evaluation = creerEvaluation();

    Note::create([
        'evaluation_id' => $evaluation->id,
        'inscription_id' => $this->inscritA->id,
        'valeur' => 0,
        'est_absent' => false,
    ]);

    $resultat = app(MoyenneService::class)->getMoyennes($this->niveau->id, $this->enseignement->id, $this->periode->id);

    $ligneA = collect($resultat['data'])->firstWhere('inscription_id', $this->inscritA->id);

    expect($resultat['data'])->toHaveCount(2)
        ->and($ligneA['evaluations'][0]['note'])->toBe(0.0)
        ->and($ligneA['diviseur'])->toBe(1.0)
        ->and($ligneA['moyenne'])->toBeNull();
});

test('La commande en simulation n\'écrit rien puis la commande corrige les moyennes de façon idempotente', function () {
    $devoir = creerEvaluation();
    $examen = creerEvaluation(['titre' => 'Examen', 'type' => 'Examen']);

    // Données « anciennes » : un 0 réel ignoré par l'ancienne formule (moyenne 16 au lieu de 8)
    Note::create(['evaluation_id' => $devoir->id, 'inscription_id' => $this->inscritA->id, 'valeur' => 0, 'est_absent' => false]);
    Note::create(['evaluation_id' => $examen->id, 'inscription_id' => $this->inscritA->id, 'valeur' => 16, 'est_absent' => false]);
    Moyenne::create([
        'inscription_id' => $this->inscritA->id,
        'enseignement_id' => $this->enseignement->id,
        'periode_academique_id' => $this->periode->id,
        'valeur' => 16,
    ]);

    $this->artisan('moyennes:recalculer', ['--dry-run' => true])->assertSuccessful();

    expect((float) moyenneDe($this->inscritA)->valeur)->toBe(16.0);

    $this->artisan('moyennes:recalculer')->assertSuccessful();

    expect((float) moyenneDe($this->inscritA)->valeur)->toBe(8.0)
        ->and(moyenneDe($this->inscritB)->valeur)->toBeNull();

    $this->artisan('moyennes:recalculer')
        ->expectsOutput('Aucune moyenne à modifier.')
        ->assertSuccessful();

    expect((float) moyenneDe($this->inscritA)->valeur)->toBe(8.0);
});

test('La commande ne modifie pas les moyennes des bulletins publiés', function () {
    $evaluation = creerEvaluation();

    Note::create(['evaluation_id' => $evaluation->id, 'inscription_id' => $this->inscritA->id, 'valeur' => 0, 'est_absent' => false]);
    Moyenne::create([
        'inscription_id' => $this->inscritA->id,
        'enseignement_id' => $this->enseignement->id,
        'periode_academique_id' => $this->periode->id,
        'valeur' => null,
    ]);
    Bulletin::create([
        'inscription_id' => $this->inscritA->id,
        'periode_academique_id' => $this->periode->id,
        'statut' => 'PUBLIE',
    ]);

    $this->artisan('moyennes:recalculer')->assertSuccessful();

    expect(moyenneDe($this->inscritA)->valeur)->toBeNull();
});

// ─── Rangs (B21) ──────────────────────────────────────────────────────────────

test('La saisie des notes enregistre les rangs selon la règle de compétition', function () {
    $inscritC = Inscription::factory()->create(['annee_universitaire_id' => $this->annee->id]);
    $inscritC->niveaux()->attach($this->niveau->id);

    saisirNotes(creerEvaluation(), [
        ['inscription_id' => $this->inscritA->id, 'valeur' => 14, 'est_absent' => false],
        ['inscription_id' => $this->inscritB->id, 'valeur' => 14, 'est_absent' => false],
        ['inscription_id' => $inscritC->id, 'valeur' => null, 'est_absent' => true],
    ])->assertOk();

    // Ex æquo au même rang ; un absent sans moyenne n'est pas classé
    expect(moyenneDe($this->inscritA)->rang)->toBe(1)
        ->and(moyenneDe($this->inscritB)->rang)->toBe(1)
        ->and(moyenneDe($inscritC)->rang)->toBeNull();

    saisirNotes(creerEvaluation(['titre' => 'Devoir 2']), [
        ['inscription_id' => $this->inscritA->id, 'valeur' => 10, 'est_absent' => false],
        ['inscription_id' => $this->inscritB->id, 'valeur' => 18, 'est_absent' => false],
    ])->assertOk();

    expect(moyenneDe($this->inscritB)->rang)->toBe(1)
        ->and(moyenneDe($this->inscritA)->rang)->toBe(2);
});

test('La lecture des moyennes calcule les rangs sans les écrire en base', function () {
    foreach ([[$this->inscritA, 12], [$this->inscritB, 15]] as [$inscrit, $valeur]) {
        Moyenne::create([
            'inscription_id' => $inscrit->id,
            'enseignement_id' => $this->enseignement->id,
            'periode_academique_id' => $this->periode->id,
            'valeur' => $valeur,
        ]);
    }

    $reponse = $this->getJson("/moyennes/search?classeId={$this->niveau->id}&enseignementId={$this->enseignement->id}&periodeId={$this->periode->id}")
        ->assertOk();

    $lignes = collect($reponse->json('data'))->keyBy('inscription_id');

    expect($lignes[$this->inscritB->id]['rang'])->toBe(1)
        ->and($lignes[$this->inscritA->id]['rang'])->toBe(2)
        ->and(moyenneDe($this->inscritA)->rang)->toBeNull()
        ->and(moyenneDe($this->inscritB)->rang)->toBeNull();
});

test('Le rang d\'un bulletin publié n\'est pas modifié par une nouvelle saisie', function () {
    Moyenne::create([
        'inscription_id' => $this->inscritA->id,
        'enseignement_id' => $this->enseignement->id,
        'periode_academique_id' => $this->periode->id,
        'valeur' => 9,
        'rang' => 2,
    ]);
    Bulletin::create([
        'inscription_id' => $this->inscritA->id,
        'periode_academique_id' => $this->periode->id,
        'statut' => 'PUBLIE',
    ]);

    saisirNotes(creerEvaluation(), [
        ['inscription_id' => $this->inscritB->id, 'valeur' => 5, 'est_absent' => false],
    ])->assertOk();

    expect(moyenneDe($this->inscritA)->rang)->toBe(2)
        ->and(moyenneDe($this->inscritB)->rang)->toBe(2);
});

test('Une recherche de moyennes sans paramètre ou avec un enseignement hors classe renvoie 422', function () {
    $this->getJson("/moyennes/search?classeId={$this->niveau->id}")
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['enseignementId', 'periodeId']);

    $autreEnseignement = Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => Professeur::factory()->create()->id,
        'annee_universitaire_id' => $this->annee->id,
    ]);

    $this->getJson("/moyennes/search?classeId={$this->niveau->id}&enseignementId={$autreEnseignement->id}&periodeId={$this->periode->id}")
        ->assertUnprocessable()
        ->assertJsonValidationErrors('enseignementId');
});
