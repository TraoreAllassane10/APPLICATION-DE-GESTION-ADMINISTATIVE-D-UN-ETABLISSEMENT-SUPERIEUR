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
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    Notification::fake();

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

    // Professeur connecté et un collègue, chacun avec un enseignement dans la même classe
    $this->compte = User::factory()->create(['annee_active' => $this->annee->id]);
    $this->compte->assignRole(RoleUser::PROFESSEUR->value);
    $this->professeur = Professeur::factory()->create(['user_id' => $this->compte->id]);
    $this->enseignement = creerEnseignementProf($this->professeur, $this->annee);

    $this->collegue = Professeur::factory()->create();
    $this->enseignementCollegue = creerEnseignementProf($this->collegue, $this->annee);

    $this->inscription = Inscription::factory()->create(['annee_universitaire_id' => $this->annee->id]);
    $this->inscription->niveaux()->attach($this->niveau->id);

    $this->actingAs($this->compte);
});

function creerEnseignementProf(Professeur $professeur, AnneeUniversitaire $annee): Enseignement
{
    $enseignement = Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => $professeur->id,
        'annee_universitaire_id' => $annee->id,
    ]);
    test()->niveau->enseignements()->attach($enseignement->id, ['coefficient' => 1]);

    return $enseignement;
}

function moyenneDeTest(Enseignement $enseignement): Moyenne
{
    return Moyenne::create([
        'inscription_id' => test()->inscription->id,
        'enseignement_id' => $enseignement->id,
        'periode_academique_id' => test()->periode->id,
        'valeur' => 12,
    ]);
}

function publierBulletinDeTest(): void
{
    Bulletin::create([
        'inscription_id' => test()->inscription->id,
        'periode_academique_id' => test()->periode->id,
        'statut' => 'PUBLIE',
    ]);
}

function evaluationProf(): Evaluation
{
    return Evaluation::create([
        'enseignement_id' => test()->enseignement->id,
        'periode_academique_id' => test()->periode->id,
        'type' => 'Devoir',
        'titre' => 'Devoir 1',
        'date' => now()->toDateString(),
        'note_maximale' => 20,
        'coefficient' => 1,
    ]);
}

function enregistrerNote(Evaluation $evaluation, $valeur, bool $absent = false)
{
    return test()->putJson(route('professeur.notes.update'), [
        'evaluation_id' => $evaluation->id,
        'notes' => [['inscription_id' => test()->inscription->id, 'valeur' => $valeur, 'est_absent' => $absent]],
    ]);
}

// --- Enseignements de l'année uniquement ---

test('Le formulaire de création ne propose que les enseignements de l\'année de travail', function () {
    $ancienneAnnee = AnneeUniversitaire::factory()->create();
    $ancienEnseignement = creerEnseignementProf($this->professeur, $ancienneAnnee);

    $this->get(route('professeur.evaluations.create'))
        ->assertInertia(fn (Assert $page) => $page
            ->has('enseignements', 1)
            ->where('enseignements.0.id', $this->enseignement->id));

    expect($ancienEnseignement->id)->not->toBe($this->enseignement->id);
});

test('Une évaluation sur un enseignement d\'une autre année est refusée', function () {
    $ancienneAnnee = AnneeUniversitaire::factory()->create();
    $ancienEnseignement = creerEnseignementProf($this->professeur, $ancienneAnnee);

    $this->post(route('professeur.evaluations.store'), [
        'enseignement_id' => $ancienEnseignement->id,
        'periode_academique_id' => $this->periode->id,
        'type' => 'Devoir',
        'titre' => 'Devoir 1',
        'date' => now()->toDateString(),
        'coefficient' => '1',
        'note_maximale' => '20',
    ])->assertSessionHasErrors(['periode_academique_id' => "La période doit appartenir à l'année de l'enseignement."]);

    expect(Evaluation::count())->toBe(0);
});

// --- Moyennes : uniquement ses enseignements ---

test('Le professeur consulte les moyennes de son enseignement', function () {
    $this->getJson(route('professeur.moyennes.getMoyennes', [
        'classeId' => $this->niveau->id,
        'enseignementId' => $this->enseignement->id,
        'periodeId' => $this->periode->id,
    ]))->assertOk();
});

test('Le professeur ne consulte pas les moyennes de l\'enseignement d\'un collègue', function () {
    $this->getJson(route('professeur.moyennes.getMoyennes', [
        'classeId' => $this->niveau->id,
        'enseignementId' => $this->enseignementCollegue->id,
        'periodeId' => $this->periode->id,
    ]))->assertForbidden();
});

test('Le professeur modifie l\'appréciation de sa matière', function () {
    $moyenne = moyenneDeTest($this->enseignement);

    $this->postJson(route('professeur.moyennes.update-appreciation', $moyenne), ['appreciation' => 'Bon travail'])
        ->assertOk();

    expect($moyenne->refresh()->appreciation)->toBe('Bon travail');
});

test('Le professeur ne modifie pas l\'appréciation de la matière d\'un collègue', function () {
    $moyenne = moyenneDeTest($this->enseignementCollegue);

    $this->postJson(route('professeur.moyennes.update-appreciation', $moyenne), ['appreciation' => 'Piraté'])
        ->assertForbidden();

    expect($moyenne->refresh()->appreciation)->toBeNull();
});

test('L\'appréciation n\'est plus modifiable après publication du bulletin', function () {
    $moyenne = moyenneDeTest($this->enseignement);
    publierBulletinDeTest();

    $this->postJson(route('professeur.moyennes.update-appreciation', $moyenne), ['appreciation' => 'Trop tard'])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['appreciation']);

    expect($moyenne->refresh()->appreciation)->toBeNull();
});

test('La page des moyennes ne charge que les classes et enseignements de l\'année, sans inscriptions', function () {
    $autreNiveau = Niveau::factory()->create();
    $ancienneAnnee = AnneeUniversitaire::factory()->create();
    $ancien = Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => $this->professeur->id,
        'annee_universitaire_id' => $ancienneAnnee->id,
    ]);
    $autreNiveau->enseignements()->attach($ancien->id, ['coefficient' => 1]);

    $this->get(route('professeur.moyennes'))
        ->assertInertia(fn (Assert $page) => $page
            ->has('niveaux', 1)
            ->where('niveaux.0.id', $this->niveau->id)
            ->has('niveaux.0.enseignements', 1)
            ->where('niveaux.0.enseignements.0.id', $this->enseignement->id)
            ->missing('niveaux.0.inscriptions'));
});

// --- Notes figées après publication ---

test('Une note n\'est plus modifiable après publication du bulletin', function () {
    $evaluation = evaluationProf();
    enregistrerNote($evaluation, 12)->assertOk();
    publierBulletinDeTest();

    enregistrerNote($evaluation, 18)
        ->assertStatus(422)
        ->assertJsonValidationErrors(['notes']);

    expect((float) Note::sole()->valeur)->toBe(12.0);
});

test('Une note renvoyée sans changement après publication est acceptée', function () {
    $evaluation = evaluationProf();
    enregistrerNote($evaluation, 12)->assertOk();
    publierBulletinDeTest();

    enregistrerNote($evaluation, 12)->assertOk();
});

test('Une note vide reste vide après publication, sans erreur', function () {
    $evaluation = evaluationProf();
    publierBulletinDeTest();

    enregistrerNote($evaluation, null)->assertOk();
    enregistrerNote($evaluation, 0)->assertStatus(422);
});

test('La page de saisie signale les étudiants dont le bulletin est publié', function () {
    $evaluation = evaluationProf();
    publierBulletinDeTest();

    $this->get(route('professeur.notes.create', $evaluation))
        ->assertInertia(fn (Assert $page) => $page
            ->where('inscriptionsVerrouillees', [$this->inscription->id]));
});

// --- Route morte supprimée ---

test('La route d\'envoi à l\'inspecteur n\'existe plus', function () {
    expect(Route::has('professeur.evaluations.send_pedagogique'))->toBeFalse();
});

test('Les moyennes indiquent si le bulletin de l\'étudiant est publié', function () {
    moyenneDeTest($this->enseignement);
    $parametres = [
        'classeId' => $this->niveau->id,
        'enseignementId' => $this->enseignement->id,
        'periodeId' => $this->periode->id,
    ];

    $this->getJson(route('professeur.moyennes.getMoyennes', $parametres))
        ->assertOk()
        ->assertJsonPath('data.0.bulletinPublie', false);

    publierBulletinDeTest();

    $this->getJson(route('professeur.moyennes.getMoyennes', $parametres))
        ->assertOk()
        ->assertJsonPath('data.0.bulletinPublie', true);
});

test('La page Moyennes présélectionne la classe, l\'enseignement et la période de l\'URL', function () {
    $this->get(route('professeur.moyennes', [
        'classe' => $this->niveau->id,
        'enseignement' => $this->enseignement->id,
        'periode' => $this->periode->id,
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filtres.classe', $this->niveau->id)
            ->where('filtres.enseignement', $this->enseignement->id)
            ->where('filtres.periode', $this->periode->id));
});

test('La présélection de la page Moyennes ignore l\'enseignement d\'un collègue et une classe inconnue', function () {
    $this->get(route('professeur.moyennes', [
        'classe' => $this->niveau->id,
        'enseignement' => $this->enseignementCollegue->id,
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filtres.classe', $this->niveau->id)
            ->where('filtres.enseignement', null));

    $this->get(route('professeur.moyennes', ['classe' => Niveau::factory()->create()->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('filtres.classe', null));
});
