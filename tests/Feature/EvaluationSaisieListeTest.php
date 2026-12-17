<?php

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\Cours;
use App\Models\Enseignement;
use App\Models\Evaluation;
use App\Models\Inscription;
use App\Models\Niveau;
use App\Models\Note;
use App\Models\PeriodeAcademique;
use App\Models\Professeur;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    $this->annee = AnneeUniversitaire::factory()->create();
    $this->periode = PeriodeAcademique::create([
        'libelle' => 'Semestre 1',
        'date_debut' => now()->subDays(30)->toDateString(),
        'date_fin' => now()->addDays(60)->toDateString(),
        'annee_universitaire_id' => $this->annee->id,
    ]);

    $this->niveau = Niveau::factory()->create();

    $this->compte = User::factory()->create(['annee_active' => $this->annee->id]);
    $this->compte->assignRole(RoleUser::PROFESSEUR->value);
    $this->professeur = Professeur::factory()->create(['user_id' => $this->compte->id]);

    $this->enseignement = Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => $this->professeur->id,
        'annee_universitaire_id' => $this->annee->id,
    ]);
    $this->niveau->enseignements()->attach($this->enseignement->id, ['coefficient' => 1]);

    $this->inscritA = Inscription::factory()->create(['annee_universitaire_id' => $this->annee->id]);
    $this->inscritB = Inscription::factory()->create(['annee_universitaire_id' => $this->annee->id]);
    $this->inscritA->niveaux()->attach($this->niveau->id);
    $this->inscritB->niveaux()->attach($this->niveau->id);

    // Évaluation complète (une note de 0 et une absence) et évaluation incomplète (une note sur deux)
    $this->complete = evaluationListeSaisie('Complète');
    Note::create(['inscription_id' => $this->inscritA->id, 'evaluation_id' => $this->complete->id, 'valeur' => 0, 'est_absent' => false]);
    Note::create(['inscription_id' => $this->inscritB->id, 'evaluation_id' => $this->complete->id, 'valeur' => null, 'est_absent' => true]);

    $this->incomplete = evaluationListeSaisie('Incomplète');
    Note::create(['inscription_id' => $this->inscritA->id, 'evaluation_id' => $this->incomplete->id, 'valeur' => 12, 'est_absent' => false]);
    Note::create(['inscription_id' => $this->inscritB->id, 'evaluation_id' => $this->incomplete->id, 'valeur' => null, 'est_absent' => false]);
});

function evaluationListeSaisie(string $titre): Evaluation
{
    return Evaluation::create([
        'enseignement_id' => test()->enseignement->id,
        'periode_academique_id' => test()->periode->id,
        'type' => 'Devoir',
        'titre' => $titre,
        'date' => now()->toDateString(),
        'note_maximale' => 20,
        'coefficient' => 1,
    ]);
}

function evaluationsListees(string $route, array $parametres = []): \Illuminate\Support\Collection
{
    $reponse = test()->get(route($route, $parametres))->assertOk();

    return collect($reponse->viewData('page')['props']['evaluations']['data'])->keyBy('titre');
}

test('La liste du professeur indique les notes saisies et attendues de chaque évaluation', function () {
    $this->actingAs($this->compte);

    $evaluations = evaluationsListees('professeur.evaluations');

    expect((int) $evaluations['Complète']['notes_saisies'])->toBe(2)
        ->and((int) $evaluations['Complète']['notes_attendues'])->toBe(2)
        ->and((int) $evaluations['Incomplète']['notes_saisies'])->toBe(1)
        ->and((int) $evaluations['Incomplète']['notes_attendues'])->toBe(2);
});

test('Le filtre « saisie incomplète » ne garde que les évaluations où il manque des notes', function () {
    $this->actingAs($this->compte);

    $evaluations = evaluationsListees('professeur.evaluations', ['saisie' => 'incomplete']);

    expect($evaluations->keys()->all())->toBe(['Incomplète']);
});

test('Le filtre « saisie incomplète » fonctionne aussi pour l\'inspecteur pédagogique', function () {
    $inspecteur = User::factory()->create(['annee_active' => $this->annee->id]);
    $inspecteur->assignRole(RoleUser::INSPECTEUR_PEDAGOGIQUE->value);
    $this->actingAs($inspecteur);

    $toutes = evaluationsListees('evaluations');
    $incompletes = evaluationsListees('evaluations', ['saisie' => 'incomplete']);

    expect($toutes)->toHaveCount(2)
        ->and((int) $toutes['Incomplète']['notes_saisies'])->toBe(1)
        ->and($incompletes->keys()->all())->toBe(['Incomplète']);
});

test('Une note d\'un étudiant hors des classes de l\'enseignement n\'est pas comptée', function () {
    $horsClasse = Inscription::factory()->create(['annee_universitaire_id' => $this->annee->id]);
    Note::create(['inscription_id' => $horsClasse->id, 'evaluation_id' => $this->incomplete->id, 'valeur' => 15, 'est_absent' => false]);
    $this->actingAs($this->compte);

    $evaluations = evaluationsListees('professeur.evaluations', ['saisie' => 'incomplete']);

    expect((int) $evaluations['Incomplète']['notes_saisies'])->toBe(1);
});

test('La liste des évaluations de l\'inspecteur ne montre que l\'année de travail', function () {
    $autreAnnee = AnneeUniversitaire::factory()->create();
    $periodeAutreAnnee = PeriodeAcademique::create([
        'libelle' => 'Semestre 1',
        'date_debut' => now()->subYear()->toDateString(),
        'date_fin' => now()->subYear()->addDays(90)->toDateString(),
        'annee_universitaire_id' => $autreAnnee->id,
    ]);
    $enseignementAutreAnnee = Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => $this->professeur->id,
        'annee_universitaire_id' => $autreAnnee->id,
    ]);
    Evaluation::create([
        'enseignement_id' => $enseignementAutreAnnee->id,
        'periode_academique_id' => $periodeAutreAnnee->id,
        'type' => 'Devoir',
        'titre' => 'Autre année',
        'date' => now()->subYear()->toDateString(),
        'note_maximale' => 20,
        'coefficient' => 1,
    ]);

    $inspecteur = User::factory()->create(['annee_active' => $this->annee->id]);
    $inspecteur->assignRole(RoleUser::INSPECTEUR_PEDAGOGIQUE->value);
    $this->actingAs($inspecteur);

    expect(evaluationsListees('evaluations')->keys()->sort()->values()->all())
        ->toBe(['Complète', 'Incomplète']);

    // En changeant d'année de travail, seule l'évaluation de l'autre année apparaît
    $inspecteur->update(['annee_active' => $autreAnnee->id]);

    expect(evaluationsListees('evaluations')->keys()->all())->toBe(['Autre année']);
});
