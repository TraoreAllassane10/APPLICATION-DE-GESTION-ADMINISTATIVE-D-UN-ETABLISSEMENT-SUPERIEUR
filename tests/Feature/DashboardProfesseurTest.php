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
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    $this->annee = AnneeUniversitaire::factory()->create();

    // Semestre 1 en cours (fin dans 20 jours : fin de période proche), semestre 2 à venir
    $this->semestre1 = PeriodeAcademique::create([
        'libelle' => 'Semestre 1',
        'date_debut' => now()->subDays(60)->toDateString(),
        'date_fin' => now()->addDays(20)->toDateString(),
        'annee_universitaire_id' => $this->annee->id,
    ]);
    $this->semestre2 = PeriodeAcademique::create([
        'libelle' => 'Semestre 2',
        'date_debut' => now()->addDays(21)->toDateString(),
        'date_fin' => now()->addDays(200)->toDateString(),
        'annee_universitaire_id' => $this->annee->id,
    ]);

    $this->niveau = Niveau::factory()->create();

    // Professeur connecté et un collègue, chacun avec un enseignement dans la même classe
    $this->compte = User::factory()->create(['annee_active' => $this->annee->id]);
    $this->compte->assignRole(RoleUser::PROFESSEUR->value);
    $this->professeur = Professeur::factory()->create(['user_id' => $this->compte->id]);
    $this->enseignement = enseignementTableauProf($this->professeur);
    $this->enseignementCollegue = enseignementTableauProf(Professeur::factory()->create());

    $this->inscritA = Inscription::factory()->create(['annee_universitaire_id' => $this->annee->id]);
    $this->inscritB = Inscription::factory()->create(['annee_universitaire_id' => $this->annee->id]);
    $this->inscritA->niveaux()->attach($this->niveau->id);
    $this->inscritB->niveaux()->attach($this->niveau->id);

    $this->actingAs($this->compte);
});

function enseignementTableauProf(Professeur $professeur): Enseignement
{
    $enseignement = Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => $professeur->id,
        'annee_universitaire_id' => test()->annee->id,
    ]);
    test()->niveau->enseignements()->attach($enseignement->id, ['coefficient' => 1]);

    return $enseignement;
}

function evaluationTableauProf(Enseignement $enseignement, ?PeriodeAcademique $periode = null): Evaluation
{
    return Evaluation::create([
        'enseignement_id' => $enseignement->id,
        'periode_academique_id' => ($periode ?? test()->semestre1)->id,
        'type' => 'Devoir',
        'titre' => 'Devoir 1',
        'date' => now()->toDateString(),
        'note_maximale' => 20,
        'coefficient' => 1,
    ]);
}

function moyenneTableauProf(Inscription $inscription, Enseignement $enseignement, ?float $valeur, ?string $appreciation = null): Moyenne
{
    return Moyenne::create([
        'inscription_id' => $inscription->id,
        'enseignement_id' => $enseignement->id,
        'periode_academique_id' => test()->semestre1->id,
        'valeur' => $valeur,
        'appreciation' => $appreciation,
    ]);
}

function tableauProfesseur(array $parametres = []): array
{
    $reponse = test()->get(route('professeur.dashboard', $parametres))->assertOk();

    return $reponse->viewData('page')['props']['tableau'];
}

test('Le tableau de bord du professeur affiche son nom et ses cours de l\'année', function () {
    // Un enseignement d'une autre année n'est pas compté
    Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => $this->professeur->id,
        'annee_universitaire_id' => AnneeUniversitaire::factory()->create()->id,
    ]);

    $reponse = $this->get(route('professeur.dashboard'))->assertOk();
    $props = $reponse->viewData('page')['props'];

    expect($props['nomProfesseur'])->toBe($this->professeur->nom_prenom)
        ->and($props['tableau']['indicateurs']['cours'])->toBe(['matieres' => 1, 'classes' => 1])
        ->and($props['tableau']['periode']['id'])->toBe($this->semestre1->id);
});

test('La période demandée est utilisée si elle appartient à l\'année de travail', function () {
    expect(tableauProfesseur(['periode' => $this->semestre2->id])['periode']['id'])
        ->toBe($this->semestre2->id);
});

test('Seules les évaluations du professeur sont comptées', function () {
    $evaluation = evaluationTableauProf($this->enseignement);
    evaluationTableauProf($this->enseignementCollegue);
    Note::create(['inscription_id' => $this->inscritA->id, 'evaluation_id' => $evaluation->id, 'valeur' => 0, 'est_absent' => false]);

    $tableau = tableauProfesseur();

    expect($tableau['indicateurs']['evaluations'])->toBe(['total' => 1, 'sansNote' => 0])
        ->and($tableau['indicateurs']['saisie'])->toBe(['saisies' => 1, 'attendues' => 2, 'taux' => 50])
        ->and($tableau['dernieresEvaluations'])->toHaveCount(1)
        ->and($tableau['dernieresEvaluations'][0]['id'])->toBe($evaluation->id)
        ->and($tableau['dernieresEvaluations'][0]['professeur'])->toBeNull();
});

test('La moyenne de ses classes ne compte que ses matières et ignore les moyennes vides', function () {
    moyenneTableauProf($this->inscritA, $this->enseignement, 8);
    moyenneTableauProf($this->inscritB, $this->enseignement, 14);
    moyenneTableauProf($this->inscritA, $this->enseignementCollegue, 20);

    $tableau = tableauProfesseur();

    expect($tableau['indicateurs']['resultats'])->toBe(['moyenne' => 11.0, 'tauxReussite' => 50]);
});

test('Sans moyenne calculée, les résultats sont en attente', function () {
    expect(tableauProfesseur()['indicateurs']['resultats'])->toBe(['moyenne' => null, 'tauxReussite' => null]);
});

test('Mes classes donne une ligne par enseignement et par classe avec ses statistiques', function () {
    $autreNiveau = Niveau::factory()->create();
    $autreNiveau->enseignements()->attach($this->enseignement->id, ['coefficient' => 1]);

    $evaluation = evaluationTableauProf($this->enseignement);
    Note::create(['inscription_id' => $this->inscritA->id, 'evaluation_id' => $evaluation->id, 'valeur' => 16, 'est_absent' => false]);
    Note::create(['inscription_id' => $this->inscritB->id, 'evaluation_id' => $evaluation->id, 'valeur' => null, 'est_absent' => true]);
    moyenneTableauProf($this->inscritA, $this->enseignement, 16);
    moyenneTableauProf($this->inscritB, $this->enseignement, 6);

    $lignes = collect(tableauProfesseur()['classes'])->keyBy('niveauId');

    expect($lignes)->toHaveCount(2)
        ->and($lignes[$this->niveau->id])->toMatchArray([
            'enseignementId' => $this->enseignement->id,
            'inscrits' => 2,
            'evaluations' => 1,
            'tauxSaisie' => 100,
            'moyenne' => 11.0,
            'minimum' => 6.0,
            'maximum' => 16.0,
            'sousDix' => 1,
        ])
        // Classe sans inscrit : aucune note attendue ni moyenne
        ->and($lignes[$autreNiveau->id])->toMatchArray([
            'inscrits' => 0,
            'tauxSaisie' => null,
            'moyenne' => null,
            'sousDix' => 0,
        ]);
});

test('Les alertes ne concernent que les enseignements et évaluations du professeur', function () {
    evaluationTableauProf($this->enseignement);

    $alertes = collect(tableauProfesseur()['alertes'])->keyBy('cle');

    // Le collègue n'a pas d'évaluation mais ce n'est pas l'affaire du professeur
    expect($alertes)->not->toHaveKey('enseignements_sans_evaluation')
        ->and($alertes['notes_incompletes']['nombre'])->toBe(1);
});

test('Un enseignement du professeur sans évaluation est signalé', function () {
    $alerte = collect(tableauProfesseur()['alertes'])->firstWhere('cle', 'enseignements_sans_evaluation');

    expect($alerte['nombre'])->toBe(1)
        ->and($alerte['elements'][0]['id'])->toBe($this->enseignement->id);
});

test('Les appréciations manquantes sont signalées à l\'approche de la fin de période', function () {
    moyenneTableauProf($this->inscritA, $this->enseignement, 12);
    moyenneTableauProf($this->inscritB, $this->enseignement, 9, 'Peut mieux faire');
    // Moyenne non calculée : rien à apprécier
    moyenneTableauProf(Inscription::factory()->create(['annee_universitaire_id' => $this->annee->id]), $this->enseignement, null);
    // Moyenne d'un collègue : ignorée
    moyenneTableauProf($this->inscritA, $this->enseignementCollegue, 12);

    $alerte = collect(tableauProfesseur()['alertes'])->firstWhere('cle', 'appreciations_manquantes');

    expect($alerte['nombre'])->toBe(1)
        ->and($alerte['elements'][0]['id'])->toBe($this->enseignement->id)
        // La classe permet d'ouvrir la page Moyennes déjà filtrée
        ->and($alerte['elements'][0]['classeId'])->toBe($this->niveau->id);
});

test('Une appréciation manquante sur un bulletin publié n\'est pas signalée', function () {
    moyenneTableauProf($this->inscritA, $this->enseignement, 12);
    Bulletin::create([
        'inscription_id' => $this->inscritA->id,
        'periode_academique_id' => $this->semestre1->id,
        'statut' => 'PUBLIE',
    ]);

    expect(collect(tableauProfesseur()['alertes'])->pluck('cle'))->not->toContain('appreciations_manquantes');
});

test('Les appréciations ne sont pas signalées loin de la fin de période', function () {
    $this->semestre1->update(['date_fin' => now()->addDays(60)->toDateString()]);
    moyenneTableauProf($this->inscritA, $this->enseignement, 12);

    expect(collect(tableauProfesseur()['alertes'])->pluck('cle'))->not->toContain('appreciations_manquantes');
});

test('Sans période définie, le tableau de bord s\'affiche sans indicateurs de période', function () {
    PeriodeAcademique::query()->delete();

    $tableau = tableauProfesseur();

    expect($tableau['periode'])->toBeNull()
        ->and($tableau['indicateurs']['evaluations'])->toBeNull()
        ->and($tableau['indicateurs']['cours'])->toBe(['matieres' => 1, 'classes' => 1])
        ->and($tableau['alertes'])->toBe([]);
});

test('La création d\'évaluation du professeur présélectionne son enseignement et la période', function () {
    $this->get(route('professeur.evaluations.create', [
        'enseignement' => $this->enseignement->id,
        'periode' => $this->semestre1->id,
    ]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('valeursInitiales.enseignement', $this->enseignement->id)
            ->where('valeursInitiales.periode', $this->semestre1->id));
});

test('La présélection ignore l\'enseignement d\'un collègue', function () {
    $this->get(route('professeur.evaluations.create', ['enseignement' => $this->enseignementCollegue->id]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('valeursInitiales.enseignement', null));
});
