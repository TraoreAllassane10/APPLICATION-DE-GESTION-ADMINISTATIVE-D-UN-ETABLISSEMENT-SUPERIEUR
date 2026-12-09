<?php

use App\Enums\RoleUser;
use App\Models\AnneeUniversitaire;
use App\Models\Filiere;
use App\Models\Niveau;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    $user = User::factory()->create();
    $user->assignRole(RoleUser::ADMINISTRATEUR->value);
    $this->actingAs($user);

    AnneeUniversitaire::factory()->create();
    $this->filiere = Filiere::factory()->create();
});

test('La création d\'un niveau redirige et l\'enregistre', function () {
    $this->from('/niveau')
        ->post('/niveau', ['nom' => 'IDA 1', 'filiere_id' => $this->filiere->id])
        ->assertRedirect('/niveau')
        ->assertSessionHasNoErrors();

    expect(Niveau::where('nom', 'IDA 1')->where('filiere_id', $this->filiere->id)->exists())->toBeTrue();
});

test('Le nom et la filière du niveau sont obligatoires', function () {
    $this->from('/niveau')
        ->post('/niveau', ['nom' => '', 'filiere_id' => ''])
        ->assertRedirect('/niveau')
        ->assertSessionHasErrors(['nom', 'filiere_id']);

    expect(Niveau::count())->toBe(0);
});

test('Une filière inexistante est refusée', function () {
    $this->post('/niveau', ['nom' => 'IDA 1', 'filiere_id' => 9999])
        ->assertSessionHasErrors(['filiere_id' => "La filière sélectionnée n'existe pas."]);

    expect(Niveau::count())->toBe(0);
});

test('La modification d\'un niveau redirige vers la liste', function () {
    $niveau = Niveau::factory()->create(['filiere_id' => $this->filiere->id]);
    $autreFiliere = Filiere::factory()->create();

    $this->put("/niveau/{$niveau->id}/update", ['nom' => 'IDA 2', 'filiere_id' => $autreFiliere->id])
        ->assertRedirect('/niveau')
        ->assertSessionHasNoErrors();

    expect($niveau->fresh())
        ->nom->toBe('IDA 2')
        ->filiere_id->toBe($autreFiliere->id);
});

test('La suppression d\'un niveau redirige vers la page précédente', function () {
    $niveau = Niveau::factory()->create(['filiere_id' => $this->filiere->id]);

    $this->from('/niveau')
        ->delete("/niveau/{$niveau->id}/delete")
        ->assertRedirect('/niveau');

    expect(Niveau::count())->toBe(0);
});
