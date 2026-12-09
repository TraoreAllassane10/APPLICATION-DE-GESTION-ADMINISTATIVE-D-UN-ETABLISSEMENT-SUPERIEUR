<?php

use App\Enums\RoleUser;
use App\Models\ActivityLog;
use App\Models\AnneeUniversitaire;
use App\Models\Professeur;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    $this->admin = utilisateurCompteAvecRole(RoleUser::ADMINISTRATEUR);
    $this->actingAs($this->admin);
    $this->annee = AnneeUniversitaire::factory()->create();
});

function utilisateurCompteAvecRole(RoleUser $role): User
{
    $user = User::factory()->create();
    $user->assignRole($role->value);

    return $user;
}

function donneesUtilisateur(array $surcharge = []): array
{
    return [
        'name' => 'Koné Awa',
        'email' => 'awa.kone@example.com',
        'password' => 'abc',
        'role' => RoleUser::COMPTABLE->value,
        ...$surcharge,
    ];
}

// ─── Création ────────────────────────────────────────────────────────────────

test('La création d\'un utilisateur lui attribue son rôle et l\'année la plus récente', function () {
    $this->from('/utilisateurs')
        ->post('/utilisateurs', donneesUtilisateur())
        ->assertRedirect('/utilisateurs')
        ->assertSessionHasNoErrors();

    $user = User::where('email', 'awa.kone@example.com')->first();

    expect($user)->not->toBeNull()
        ->and($user->hasRole(RoleUser::COMPTABLE->value))->toBeTrue()
        ->and(Hash::check('abc', $user->password))->toBeTrue()
        ->and($user->annee_active)->toBe($this->annee->id);
});

test('Un mot de passe court est accepté (pas de règle de longueur)', function () {
    $this->post('/utilisateurs', donneesUtilisateur(['password' => '1']))
        ->assertSessionHasNoErrors();

    expect(User::where('email', 'awa.kone@example.com')->exists())->toBeTrue();
});

test('Un email déjà utilisé est refusé sous le champ', function () {
    User::factory()->create(['email' => 'awa.kone@example.com']);

    $this->post('/utilisateurs', donneesUtilisateur())
        ->assertSessionHasErrors(['email' => 'Cette adresse email est déjà utilisée.']);
});

test('Un rôle inconnu est refusé et aucun compte n\'est créé', function () {
    $this->post('/utilisateurs', donneesUtilisateur(['role' => 'Directeur']))
        ->assertSessionHasErrors('role');

    expect(User::where('email', 'awa.kone@example.com')->exists())->toBeFalse();
});

test('La création d\'un utilisateur est tracée sans mot de passe', function () {
    $this->post('/utilisateurs', donneesUtilisateur());

    $log = ActivityLog::where('entite_type', 'Utilisateur')->where('action', 'Création')->first();

    expect($log)->not->toBeNull()
        ->and($log->user_id)->toBe($this->admin->id)
        ->and(json_encode($log->nouvelle_valeur))->not->toContain('password');
});

// ─── Suppression ─────────────────────────────────────────────────────────────

test('L\'administrateur supprime un utilisateur et la suppression est tracée', function () {
    $cible = utilisateurCompteAvecRole(RoleUser::COMPTABLE);

    $this->from('/utilisateurs')
        ->delete("/utilisateurs/{$cible->id}/delete")
        ->assertRedirect('/utilisateurs')
        ->assertSessionHasNoErrors();

    expect(User::find($cible->id))->toBeNull()
        ->and(ActivityLog::where('entite_type', 'Utilisateur')->where('action', 'Suppression')->exists())->toBeTrue();
});

test('Un utilisateur ne peut pas supprimer son propre compte', function () {
    $this->delete("/utilisateurs/{$this->admin->id}/delete")
        ->assertSessionHasErrors(['utilisateur' => 'Vous ne pouvez pas supprimer votre propre compte.']);

    expect(User::find($this->admin->id))->not->toBeNull();
});

test('L\'administrateur peut supprimer un autre administrateur', function () {
    $autreAdmin = utilisateurCompteAvecRole(RoleUser::ADMINISTRATEUR);

    $this->delete("/utilisateurs/{$autreAdmin->id}/delete")->assertSessionHasNoErrors();

    expect(User::find($autreAdmin->id))->toBeNull();
});

test('Le compte d\'un professeur existant ne peut pas être supprimé ici', function () {
    $cible = utilisateurCompteAvecRole(RoleUser::PROFESSEUR);
    Professeur::factory()->create(['user_id' => $cible->id]);

    $this->delete("/utilisateurs/{$cible->id}/delete")
        ->assertSessionHasErrors('utilisateur');

    expect(User::find($cible->id))->not->toBeNull();
});

test('Seul l\'administrateur accède à la gestion des utilisateurs', function (RoleUser $role) {
    $cible = utilisateurCompteAvecRole(RoleUser::SCOLARITE);
    $this->actingAs(utilisateurCompteAvecRole($role));

    $this->get('/utilisateurs')->assertForbidden();
    $this->post('/utilisateurs', donneesUtilisateur())->assertForbidden();
    $this->delete("/utilisateurs/{$cible->id}/delete")->assertForbidden();

    expect(User::where('email', 'awa.kone@example.com')->exists())->toBeFalse()
        ->and(User::find($cible->id))->not->toBeNull();
})->with([
    'comptable' => [RoleUser::COMPTABLE],
    'secrétaire' => [RoleUser::SCOLARITE],
    'inspecteur' => [RoleUser::INSPECTEUR_PEDAGOGIQUE],
    'professeur' => [RoleUser::PROFESSEUR],
]);
