<?php

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\Bulletin;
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
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    $this->inspecteur = User::factory()->create();
    $this->inspecteur->assignRole(RoleUser::INSPECTEUR_PEDAGOGIQUE->value);
    $this->actingAs($this->inspecteur);

    // Année de travail fixée : sinon l'utilisateur suit l'année la plus récente,
    // et une autre année créée dans un test (dates aléatoires) pourrait la remplacer
    $this->annee = AnneeUniversitaire::factory()->create();
    $this->inspecteur->update(['annee_active' => $this->annee->id]);

    // Semestre 1 en cours (fin dans 60 jours), semestre 2 à venir
    $this->semestre1 = PeriodeAcademique::create([
        'libelle' => 'Semestre 1',
        'date_debut' => now()->subDays(30)->toDateString(),
        'date_fin' => now()->addDays(60)->toDateString(),
        'annee_universitaire_id' => $this->annee->id,
    ]);
    $this->semestre2 = PeriodeAcademique::create([
        'libelle' => 'Semestre 2',
        'date_debut' => now()->addDays(61)->toDateString(),
        'date_fin' => now()->addDays(200)->toDateString(),
        'annee_universitaire_id' => $this->annee->id,
    ]);

    // Une classe, un enseignement et deux inscrits
    $this->niveau = Niveau::factory()->create();
    $this->enseignement = Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => Professeur::factory()->create()->id,
        'annee_universitaire_id' => $this->annee->id,
    ]);
    $this->niveau->enseignements()->attach($this->enseignement->id, ['coefficient' => 1]);

    $this->inscritA = Inscription::factory()->create(['annee_universitaire_id' => $this->annee->id]);
    $this->inscritB = Inscription::factory()->create(['annee_universitaire_id' => $this->annee->id]);
    $this->inscritA->niveaux()->attach($this->niveau->id);
    $this->inscritB->niveaux()->attach($this->niveau->id);
});

function evaluationDashboard(PeriodeAcademique $periode): Evaluation
{
    return Evaluation::create([
        'enseignement_id' => test()->enseignement->id,
        'periode_academique_id' => $periode->id,
        'type' => 'Devoir',
        'titre' => 'Devoir 1',
        'date' => now()->toDateString(),
        'note_maximale' => 20,
        'coefficient' => 1,
    ]);
}

function blocPedagogique(array $parametres = []): array
{
    $reponse = test()->get(route('dashboard', $parametres))->assertOk();

    return $reponse->viewData('page')['props']['pedagogie'];
}

test('La période en cours est choisie par défaut', function () {
    $bloc = blocPedagogique();

    expect($bloc['periode']['id'])->toBe($this->semestre1->id)
        ->and($bloc['periode']['statut'])->toBe('en_cours')
        ->and($bloc['periodes'])->toHaveCount(2);
});

test('La période demandée est utilisée si elle appartient à l\'année de travail', function () {
    expect(blocPedagogique(['periode' => $this->semestre2->id])['periode']['id'])
        ->toBe($this->semestre2->id);
});

test('Une période d\'une autre année est ignorée', function () {
    $autreAnnee = AnneeUniversitaire::factory()->create();
    $periodeAutreAnnee = PeriodeAcademique::create([
        'libelle' => 'Semestre 1',
        'date_debut' => now()->subDays(10)->toDateString(),
        'date_fin' => now()->addDays(10)->toDateString(),
        'annee_universitaire_id' => $autreAnnee->id,
    ]);

    expect(blocPedagogique(['periode' => $periodeAutreAnnee->id])['periode']['id'])
        ->toBe($this->semestre1->id);
});

test('Une note de 0 et une absence comptent comme notes saisies', function () {
    $evaluation = evaluationDashboard($this->semestre1);
    Note::create(['inscription_id' => $this->inscritA->id, 'evaluation_id' => $evaluation->id, 'valeur' => 0, 'est_absent' => false]);
    Note::create(['inscription_id' => $this->inscritB->id, 'evaluation_id' => $evaluation->id, 'valeur' => null, 'est_absent' => true]);

    $bloc = blocPedagogique();

    expect($bloc['indicateurs']['saisie'])->toBe(['saisies' => 2, 'attendues' => 2, 'taux' => 100])
        ->and($bloc['indicateurs']['evaluations'])->toBe(['total' => 1, 'sansNote' => 0])
        ->and(collect($bloc['alertes'])->pluck('cle'))->not->toContain('notes_incompletes');
});

test('Une note vide non absente n\'est pas comptée comme saisie', function () {
    $evaluation = evaluationDashboard($this->semestre1);
    Note::create(['inscription_id' => $this->inscritA->id, 'evaluation_id' => $evaluation->id, 'valeur' => 12, 'est_absent' => false]);
    Note::create(['inscription_id' => $this->inscritB->id, 'evaluation_id' => $evaluation->id, 'valeur' => null, 'est_absent' => false]);

    $bloc = blocPedagogique();
    $alerte = collect($bloc['alertes'])->firstWhere('cle', 'notes_incompletes');

    expect($bloc['indicateurs']['saisie']['taux'])->toBe(50)
        ->and($alerte['nombre'])->toBe(1);
});

test('Une évaluation sans aucune note est signalée', function () {
    evaluationDashboard($this->semestre1);

    expect(blocPedagogique()['indicateurs']['evaluations'])->toBe(['total' => 1, 'sansNote' => 1]);
});

test('Un enseignement sans évaluation sur la période est signalé', function () {
    $alerte = collect(blocPedagogique()['alertes'])->firstWhere('cle', 'enseignements_sans_evaluation');

    expect($alerte['nombre'])->toBe(1);
});

test('Les évaluations d\'une autre période ne sont pas comptées', function () {
    evaluationDashboard($this->semestre2);

    expect(blocPedagogique()['indicateurs']['evaluations']['total'])->toBe(0);
});

test('La moyenne générale et le taux de réussite viennent des bulletins', function () {
    Bulletin::create(['inscription_id' => $this->inscritA->id, 'periode_academique_id' => $this->semestre1->id, 'moyenne_generale' => 14, 'statut' => 'PUBLIE']);
    Bulletin::create(['inscription_id' => $this->inscritB->id, 'periode_academique_id' => $this->semestre1->id, 'moyenne_generale' => 8, 'statut' => 'VALIDE']);

    $indicateurs = blocPedagogique()['indicateurs'];

    expect((float) $indicateurs['resultats']['moyenneGenerale'])->toBe(11.0)
        ->and($indicateurs['resultats']['tauxReussite'])->toBe(50)
        ->and($indicateurs['bulletins'])->toBe(['publies' => 1, 'attendus' => 2]);
});

test('Sans bulletin, la moyenne générale est en attente', function () {
    expect(blocPedagogique()['indicateurs']['resultats'])
        ->toBe(['moyenneGenerale' => null, 'tauxReussite' => null]);
});

test('Les alertes de bulletins n\'apparaissent qu\'à l\'approche de la fin de la période', function () {
    $cles = fn () => collect(blocPedagogique()['alertes'])->pluck('cle');

    // Fin du semestre 1 dans 60 jours : pas encore d'alerte
    expect($cles())->not->toContain('bulletins_non_generes');

    // Fin dans 10 jours : les deux inscrits n'ont pas de bulletin
    $this->semestre1->update(['date_fin' => now()->addDays(10)->toDateString()]);
    $alerte = collect(blocPedagogique()['alertes'])->firstWhere('cle', 'bulletins_non_generes');

    expect($alerte['nombre'])->toBe(2);
});

test('Sans période définie, seule l\'alerte des périodes est envoyée', function () {
    PeriodeAcademique::query()->delete();

    $bloc = blocPedagogique();

    expect($bloc['periode'])->toBeNull()
        ->and($bloc['indicateurs'])->toBeNull()
        ->and($bloc['alertes'])->toHaveCount(1)
        ->and($bloc['alertes'][0]['cle'])->toBe('periodes_manquantes')
        ->and($bloc['alertes'][0]['nombre'])->toBe(2);
});

test('L\'administrateur reçoit le bloc pédagogique', function () {
    $admin = User::factory()->create();
    $admin->assignRole(RoleUser::ADMINISTRATEUR->value);
    $admin->update(['annee_active' => $this->annee->id]);

    $this->actingAs($admin)->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page->has('pedagogie.indicateurs'));
});

test('Le comptable et la secrétaire ne reçoivent pas le bloc pédagogique', function (RoleUser $role) {
    $user = User::factory()->create();
    $user->assignRole($role->value);

    $this->actingAs($user)->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page->missing('pedagogie'));
})->with([
    'comptable' => [RoleUser::COMPTABLE],
    'secrétaire' => [RoleUser::SCOLARITE],
]);

test('L\'avancement par classe compte inscrits, évaluations, saisie, moyenne et bulletins', function () {
    $evaluation = evaluationDashboard($this->semestre1);
    Note::create(['inscription_id' => $this->inscritA->id, 'evaluation_id' => $evaluation->id, 'valeur' => 15, 'est_absent' => false]);
    Bulletin::create(['inscription_id' => $this->inscritA->id, 'periode_academique_id' => $this->semestre1->id, 'moyenne_generale' => 15, 'statut' => 'PUBLIE']);
    Bulletin::create(['inscription_id' => $this->inscritB->id, 'periode_academique_id' => $this->semestre1->id, 'moyenne_generale' => 10, 'statut' => 'BROUILLON']);

    $classe = blocPedagogique()['classes'][0];

    expect($classe['id'])->toBe($this->niveau->id)
        ->and($classe['inscrits'])->toBe(2)
        ->and($classe['enseignements'])->toBe(1)
        ->and($classe['evaluations'])->toBe(1)
        ->and($classe['tauxSaisie'])->toBe(50)
        ->and((float) $classe['moyenne'])->toBe(12.5)
        ->and($classe['bulletins'])->toBe(['brouillons' => 1, 'valides' => 0, 'publies' => 1]);
});

test('Une classe sans inscrit ni enseignement sur l\'année n\'apparaît pas', function () {
    Niveau::factory()->create();

    expect(blocPedagogique()['classes'])->toHaveCount(1);
});

test('Les mentions des bulletins sont regroupées dans l\'ordre, sans mention = Non évalué', function () {
    Bulletin::create(['inscription_id' => $this->inscritA->id, 'periode_academique_id' => $this->semestre1->id, 'moyenne_generale' => 14.5, 'mention' => 'Bien']);
    Bulletin::create(['inscription_id' => $this->inscritB->id, 'periode_academique_id' => $this->semestre1->id, 'moyenne_generale' => null, 'mention' => null]);

    $mentions = collect(blocPedagogique()['mentions'])->pluck('total', 'mention');

    expect($mentions->keys()->all())->toBe(['Très Bien', 'Bien', 'Assez Bien', 'Passable', 'Insuffisant', 'Médiocre', 'Non évalué'])
        ->and($mentions['Bien'])->toBe(1)
        ->and($mentions['Non évalué'])->toBe(1)
        ->and($mentions['Très Bien'])->toBe(0);
});

test('Sans bulletin, la répartition des mentions est vide', function () {
    expect(blocPedagogique()['mentions'])->toBe([]);
});

test('Les dernières évaluations sont celles de la période, avec l\'avancement de la saisie', function () {
    $evaluation = evaluationDashboard($this->semestre1);
    evaluationDashboard($this->semestre2);
    Note::create(['inscription_id' => $this->inscritA->id, 'evaluation_id' => $evaluation->id, 'valeur' => 0, 'est_absent' => false]);

    $dernieres = blocPedagogique()['dernieresEvaluations'];

    expect($dernieres)->toHaveCount(1)
        ->and($dernieres[0]['id'])->toBe($evaluation->id)
        ->and($dernieres[0]['matiere'])->toBe($this->enseignement->cours->nom)
        ->and($dernieres[0]['classes'])->toBe($this->niveau->nom)
        ->and($dernieres[0]['saisies'])->toBe(1)
        ->and($dernieres[0]['attendues'])->toBe(2);
});

test('L\'alerte des notes incomplètes liste les évaluations concernées', function () {
    $evaluation = evaluationDashboard($this->semestre1);
    Note::create(['inscription_id' => $this->inscritA->id, 'evaluation_id' => $evaluation->id, 'valeur' => 12, 'est_absent' => false]);

    $alerte = collect(blocPedagogique()['alertes'])->firstWhere('cle', 'notes_incompletes');

    expect($alerte['totalElements'])->toBe(1)
        ->and($alerte['elements'][0]['id'])->toBe($evaluation->id)
        ->and($alerte['elements'][0]['libelle'])->toBe('Devoir 1')
        ->and($alerte['elements'][0]['detail'])->toContain('1 / 2 notes');
});

test('Une alerte liste au plus 5 éléments et donne leur nombre réel', function () {
    foreach (range(1, 6) as $i) {
        evaluationDashboard($this->semestre1);
    }

    $alerte = collect(blocPedagogique()['alertes'])->firstWhere('cle', 'notes_incompletes');

    expect($alerte['elements'])->toHaveCount(5)
        ->and($alerte['totalElements'])->toBe(6);
});

test('L\'alerte des enseignements sans évaluation liste les enseignements', function () {
    $alerte = collect(blocPedagogique()['alertes'])->firstWhere('cle', 'enseignements_sans_evaluation');

    expect($alerte['elements'][0]['id'])->toBe($this->enseignement->id)
        ->and($alerte['elements'][0]['libelle'])->toBe($this->enseignement->cours->nom);
});

test('Les alertes de bulletins sont regroupées par classe', function () {
    $this->semestre1->update(['date_fin' => now()->addDays(10)->toDateString()]);
    Bulletin::create(['inscription_id' => $this->inscritA->id, 'periode_academique_id' => $this->semestre1->id, 'statut' => 'BROUILLON']);

    $alertes = collect(blocPedagogique()['alertes']);
    $nonGeneres = $alertes->firstWhere('cle', 'bulletins_non_generes');
    $nonPublies = $alertes->firstWhere('cle', 'bulletins_non_publies');

    expect($nonGeneres['nombre'])->toBe(1)
        ->and($nonGeneres['totalElements'])->toBe(1)
        ->and($nonGeneres['elements'][0]['id'])->toBe($this->niveau->id)
        ->and($nonGeneres['elements'][0]['detail'])->toBe('1 bulletin(s) non générés')
        ->and($nonPublies['elements'][0]['detail'])->toBe('1 brouillon(s), 0 validé(s)');
});

test('La page des bulletins reçoit la classe et la période demandées', function () {
    $this->get(route('bulletins', ['classe' => $this->niveau->id, 'periode' => $this->semestre1->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filtres.classe', $this->niveau->id)
            ->where('filtres.periode', $this->semestre1->id));
});
