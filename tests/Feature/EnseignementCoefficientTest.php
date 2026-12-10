<?php

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\Cours;
use App\Models\Enseignement;
use App\Models\Niveau;
use App\Models\Professeur;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    // Connexion avant toute création observée (audit)
    $this->actingAs(utilisateurCoefficientAvecRole(RoleUser::INSPECTEUR_PEDAGOGIQUE));

    // Un enseignement donné dans deux classes, avec des coefficients différents
    $annee = AnneeUniversitaire::factory()->create();
    $this->enseignement = Enseignement::factory()->create([
        'cours_id' => Cours::factory()->create()->id,
        'professeur_id' => Professeur::factory()->create()->id,
        'annee_universitaire_id' => $annee->id,
    ]);
    $this->classeA = Niveau::factory()->create();
    $this->classeB = Niveau::factory()->create();
    $this->enseignement->niveaux()->attach([
        $this->classeA->id => ['coefficient' => 4],
        $this->classeB->id => ['coefficient' => 2],
    ]);
});

function utilisateurCoefficientAvecRole(RoleUser $role): User
{
    $user = User::factory()->create();
    $user->assignRole($role->value);

    return $user;
}

function urlCoefficient(int $enseignementId): string
{
    return "/enseignement/{$enseignementId}/update-coefficient-in-classe";
}

function coefficientEnBase(int $enseignementId, int $classeId): ?float
{
    $valeur = DB::table('enseignement_classe')
        ->where('enseignement_id', $enseignementId)
        ->where('niveau_id', $classeId)
        ->value('coefficient');

    return $valeur === null ? null : (float) $valeur;
}

test('Modifier le coefficient dans une classe ne détache pas les autres classes', function () {
    $this->putJson(urlCoefficient($this->enseignement->id), [
        'classeId' => $this->classeA->id,
        'coefficient' => 5,
    ])->assertOk()->assertJson(['success' => true]);

    expect(coefficientEnBase($this->enseignement->id, $this->classeA->id))->toBe(5.0)
        ->and(coefficientEnBase($this->enseignement->id, $this->classeB->id))->toBe(2.0)
        ->and($this->enseignement->niveaux()->count())->toBe(2);
});

test('Un coefficient décimal à deux chiffres est accepté', function () {
    $this->putJson(urlCoefficient($this->enseignement->id), [
        'classeId' => $this->classeB->id,
        'coefficient' => 1.5,
    ])->assertOk();

    expect(coefficientEnBase($this->enseignement->id, $this->classeB->id))->toBe(1.5);
});

test('L\'administrateur peut modifier le coefficient', function () {
    $this->actingAs(utilisateurCoefficientAvecRole(RoleUser::ADMINISTRATEUR));

    $this->putJson(urlCoefficient($this->enseignement->id), [
        'classeId' => $this->classeA->id,
        'coefficient' => 3,
    ])->assertOk();

    expect(coefficientEnBase($this->enseignement->id, $this->classeA->id))->toBe(3.0);
});

test('Une classe où l\'enseignement n\'est pas donné est refusée sans être rattachée', function () {
    $autreClasse = Niveau::factory()->create();

    $this->putJson(urlCoefficient($this->enseignement->id), [
        'classeId' => $autreClasse->id,
        'coefficient' => 3,
    ])->assertUnprocessable()->assertJsonValidationErrors('classeId');

    expect($this->enseignement->niveaux()->count())->toBe(2)
        ->and(coefficientEnBase($this->enseignement->id, $autreClasse->id))->toBeNull()
        ->and(coefficientEnBase($this->enseignement->id, $this->classeA->id))->toBe(4.0);
});

test('Une classe inexistante est refusée', function () {
    $this->putJson(urlCoefficient($this->enseignement->id), [
        'classeId' => 999999,
        'coefficient' => 3,
    ])->assertUnprocessable()->assertJsonValidationErrors('classeId');
});

test('Un coefficient invalide est refusé', function (mixed $coefficient) {
    $this->putJson(urlCoefficient($this->enseignement->id), [
        'classeId' => $this->classeA->id,
        'coefficient' => $coefficient,
    ])->assertUnprocessable()->assertJsonValidationErrors('coefficient');

    expect(coefficientEnBase($this->enseignement->id, $this->classeA->id))->toBe(4.0);
})->with([
    'absent' => [null],
    'zéro' => [0],
    'négatif' => [-2],
    'texte' => ['abc'],
    'trois décimales' => [1.234],
    'hors limite de la colonne' => [1000],
]);

test('Un enseignement inexistant renvoie 404', function () {
    $this->putJson(urlCoefficient(999999), [
        'classeId' => $this->classeA->id,
        'coefficient' => 3,
    ])->assertNotFound();
});

test('Un rôle non autorisé ne peut pas modifier le coefficient', function (RoleUser $role) {
    $this->actingAs(utilisateurCoefficientAvecRole($role));

    $this->putJson(urlCoefficient($this->enseignement->id), [
        'classeId' => $this->classeA->id,
        'coefficient' => 9,
    ])->assertForbidden();

    expect(coefficientEnBase($this->enseignement->id, $this->classeA->id))->toBe(4.0);
})->with([
    'professeur' => [RoleUser::PROFESSEUR],
    'comptable' => [RoleUser::COMPTABLE],
    'secrétaire' => [RoleUser::SCOLARITE],
]);
