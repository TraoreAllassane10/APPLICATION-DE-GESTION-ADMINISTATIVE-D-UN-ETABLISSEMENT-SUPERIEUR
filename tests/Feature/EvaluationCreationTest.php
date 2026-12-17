<?php

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\Cours;
use App\Models\Enseignement;
use App\Models\Evaluation;
use App\Models\Inscription;
use App\Models\Note;
use App\Models\PeriodeAcademique;
use App\Models\Professeur;
use App\Models\User;
use App\Notifications\EvaluationCreatedNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    Notification::fake();

    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    $this->inspecteur = User::factory()->create();
    $this->inspecteur->assignRole(RoleUser::INSPECTEUR_PEDAGOGIQUE->value);
    $this->actingAs($this->inspecteur);

    $this->annee = AnneeUniversitaire::factory()->create();
    $this->inspecteur->update(['annee_active' => $this->annee->id]);

    $this->periode = PeriodeAcademique::create([
        'libelle' => 'Semestre 1',
        'date_debut' => now()->subDays(30)->toDateString(),
        'date_fin' => now()->addDays(60)->toDateString(),
        'annee_universitaire_id' => $this->annee->id,
    ]);

    // Professeur avec un compte, et son enseignement de l'année
    $this->compteProfesseur = User::factory()->create(['annee_active' => $this->annee->id]);
    $this->compteProfesseur->assignRole(RoleUser::PROFESSEUR->value);
    $this->professeur = Professeur::factory()->create(['user_id' => $this->compteProfesseur->id]);

    $this->enseignement = Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => $this->professeur->id,
        'annee_universitaire_id' => $this->annee->id,
    ]);
});

function donneesEvaluation(array $surcharge = []): array
{
    return array_merge([
        'enseignement_id' => test()->enseignement->id,
        'periode_academique_id' => test()->periode->id,
        'type' => 'Devoir',
        'titre' => 'Devoir 1',
        'date' => now()->toDateString(),
        'coefficient' => '2',
        'note_maximale' => '20',
    ], $surcharge);
}

test('L\'inspecteur crée une évaluation et revient à la liste des évaluations', function () {
    $this->post(route('evaluations.store'), donneesEvaluation())
        ->assertRedirect(route('evaluations'));

    $evaluation = Evaluation::sole();

    expect($evaluation->titre)->toBe('Devoir 1')
        ->and($evaluation->coefficient)->toBe(2)
        ->and($evaluation->note_maximale)->toBe(20)
        ->and($evaluation->periode_academique_id)->toBe($this->periode->id);
});

test('Les champs vides affichent les mêmes messages qu\'avant la migration', function () {
    $this->post(route('evaluations.store'), [
        'enseignement_id' => '',
        'periode_academique_id' => '',
        'type' => '',
        'titre' => '',
        'date' => '',
        'coefficient' => '',
        'note_maximale' => '',
    ])->assertSessionHasErrors([
        'enseignement_id' => 'Veuillez selectionner un enseignement.',
        'periode_academique_id' => 'Veuillez selectionner la période académique',
        'type' => "Veuillez selectionner le type d'évaluation",
        'titre' => 'Titre trop court',
        'date' => "Veuillez selectionner la date d'evaluation",
        'coefficient' => 'Veuillez saisir le coefficient',
        'note_maximale' => 'La note maximale doit être 10 ou 20',
    ]);

    expect(Evaluation::count())->toBe(0);
});

test('Un titre de moins de 3 caractères est refusé', function () {
    $this->post(route('evaluations.store'), donneesEvaluation(['titre' => 'ab']))
        ->assertSessionHasErrors(['titre' => 'Titre trop court']);
});

test('Une note maximale autre que 10 ou 20 est refusée', function () {
    $this->post(route('evaluations.store'), donneesEvaluation(['note_maximale' => '15']))
        ->assertSessionHasErrors(['note_maximale' => 'La note maximale doit être 10 ou 20']);
});

test('Un coefficient inférieur à 1 est refusé', function () {
    $this->post(route('evaluations.store'), donneesEvaluation(['coefficient' => '0']))
        ->assertSessionHasErrors(['coefficient' => 'Veuillez saisir le coefficient']);
});

test('La page de création présélectionne l\'enseignement et la période demandés', function () {
    $this->get(route('evaluations.create', [
        'enseignement' => $this->enseignement->id,
        'periode' => $this->periode->id,
    ]))->assertInertia(fn (Assert $page) => $page
        ->where('valeursInitiales.enseignement', $this->enseignement->id)
        ->where('valeursInitiales.periode', $this->periode->id));
});

test('Une présélection hors des listes proposées est ignorée', function () {
    $this->get(route('evaluations.create', ['enseignement' => 99999, 'periode' => 99999]))
        ->assertInertia(fn (Assert $page) => $page
            ->where('valeursInitiales.enseignement', null)
            ->where('valeursInitiales.periode', null));
});

test('Le professeur crée une évaluation, les inspecteurs sont notifiés', function () {
    $this->actingAs($this->compteProfesseur)
        ->post(route('professeur.evaluations.store'), donneesEvaluation())
        ->assertRedirect(route('professeur.evaluations'));

    expect(Evaluation::count())->toBe(1);
    Notification::assertSentTo($this->inspecteur, EvaluationCreatedNotification::class);
});

test('Le professeur ne crée pas d\'évaluation pour l\'enseignement d\'un autre', function () {
    $autreEnseignement = Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => Professeur::factory()->create()->id,
        'annee_universitaire_id' => $this->annee->id,
    ]);

    $this->actingAs($this->compteProfesseur)
        ->post(route('professeur.evaluations.store'), donneesEvaluation(['enseignement_id' => $autreEnseignement->id]))
        ->assertSessionHasErrors(['formulaire' => "La création d'evaluation a echouée !"]);

    expect(Evaluation::count())->toBe(0);
});

// ---------------------------------------------------------------------------
// Modification (même formulaire <Form>, même comportement qu'avant la migration)
// ---------------------------------------------------------------------------

function evaluationExistante(): Evaluation
{
    return Evaluation::create(array_merge(donneesEvaluation(), ['coefficient' => 1, 'note_maximale' => 20]));
}

function donneesModification(array $surcharge = []): array
{
    return array_merge([
        'type' => 'Examen',
        'titre' => 'Examen final',
        'date' => now()->toDateString(),
        'coefficient' => '3',
        'note_maximale' => '20',
    ], $surcharge);
}

test('L\'inspecteur modifie une évaluation et revient à la liste des évaluations', function () {
    $evaluation = evaluationExistante();

    $this->put(route('evaluations.update', $evaluation), donneesModification())
        ->assertRedirect(route('evaluations'));

    $evaluation->refresh();

    expect($evaluation->titre)->toBe('Examen final')
        ->and($evaluation->type)->toBe('Examen')
        ->and($evaluation->coefficient)->toBe(3);
});

test('La modification affiche les mêmes messages qu\'avant la migration', function () {
    $evaluation = evaluationExistante();

    $this->put(route('evaluations.update', $evaluation), [
        'type' => '',
        'titre' => 'ab',
        'date' => '',
        'coefficient' => '0',
        'note_maximale' => '15',
    ])->assertSessionHasErrors([
        'type' => "Veuillez selectionner le type d'évaluation",
        'titre' => 'Titre trop court',
        'date' => "Veuillez selectionner la date d'evaluation",
        'coefficient' => 'Veuillez saisir le coefficient',
        'note_maximale' => 'La note maximale doit être 10 ou 20',
    ]);
});

test('Un barème incompatible avec les notes saisies renvoie une erreur globale', function () {
    $evaluation = evaluationExistante();
    $inscription = Inscription::factory()->create(['annee_universitaire_id' => $this->annee->id]);
    Note::create(['inscription_id' => $inscription->id, 'evaluation_id' => $evaluation->id, 'valeur' => 18, 'est_absent' => false]);

    $this->put(route('evaluations.update', $evaluation), donneesModification(['coefficient' => '1', 'note_maximale' => '10']))
        ->assertSessionHasErrors(['formulaire'])
        ->assertSessionDoesntHaveErrors(['note_maximale']);

    expect(session('errors')->first('formulaire'))->toContain('Impossible de passer le barème à /10')
        ->and($evaluation->refresh()->note_maximale)->toBe(20);
});

test('Le professeur modifie son évaluation et revient à sa liste', function () {
    $evaluation = evaluationExistante();

    $this->actingAs($this->compteProfesseur)
        ->put(route('professeur.evaluations.update', $evaluation), donneesModification())
        ->assertRedirect(route('professeur.evaluations'));

    expect($evaluation->refresh()->titre)->toBe('Examen final');
});
