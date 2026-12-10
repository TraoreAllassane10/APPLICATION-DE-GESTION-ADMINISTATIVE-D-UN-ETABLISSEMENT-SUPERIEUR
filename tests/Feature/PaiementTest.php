<?php

use App\Enums\RoleUser;
use App\Enums\TypeAction;
use App\Exports\PaiementExport;
use App\Models\ActivityLog;
use App\Models\AnneeUniversitaire;
use App\Models\Inscription;
use App\Models\Paiement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Maatwebsite\Excel\Facades\Excel;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

// Montant total de l'inscription de test (frais annexes 20 000 + scolarité 145 000)
const PAIEMENT_MONTANT_TOTAL = 165000;

beforeEach(function () {
    foreach (RoleUser::cases() as $role) {
        Role::firstOrCreate(['name' => $role->value]);
    }

    // Connexion avant toute création observée (audit)
    $this->comptable = utilisateurPaiementAvecRole(RoleUser::COMPTABLE);
    $this->actingAs($this->comptable);

    $annee = AnneeUniversitaire::factory()->create();
    $this->inscription = Inscription::factory()->create([
        'annee_universitaire_id' => $annee->id,
        'montant_total' => PAIEMENT_MONTANT_TOTAL,
    ]);
});

function utilisateurPaiementAvecRole(RoleUser $role): User
{
    $user = User::factory()->create();
    $user->assignRole($role->value);

    return $user;
}

function donneesPaiement(array $surcharge = []): array
{
    return array_merge([
        'reference' => 'REF-' . uniqid(),
        'date_paiement' => now()->toDateString(),
        'methode_paiement' => 'Wave',
        'montant' => 50000,
    ], $surcharge);
}

function creerPaiementExistant(Inscription $inscription, int $montant, string $reference = 'REF-EXISTANT'): Paiement
{
    return Paiement::create([
        'reference' => $reference,
        'date_paiement' => now(),
        'methode_paiement' => 'ESPECES',
        'montant' => $montant,
        'receveur_id' => Auth::id(),
        'nom_receveur' => Auth::user()->name,
        'inscription_id' => $inscription->id,
    ]);
}

// ─── Encaissement ─────────────────────────────────────────────────────────────

test('Un comptable enregistre un paiement valide à son nom', function () {
    $this->from("/inscriptions/{$this->inscription->id}")
        ->post("/inscriptions/{$this->inscription->id}/paiement", donneesPaiement(['reference' => 'REF-A1']))
        ->assertRedirect("/inscriptions/{$this->inscription->id}")
        ->assertSessionHasNoErrors();

    $paiement = Paiement::first();
    expect($paiement)->not->toBeNull()
        ->and($paiement->montant)->toBe(50000)
        ->and($paiement->reference)->toBe('REF-A1')
        ->and($paiement->methode_paiement)->toBe('WAVE')
        ->and($paiement->receveur_id)->toBe($this->comptable->id)
        ->and($paiement->nom_receveur)->toBe($this->comptable->name);
});

test('Un administrateur peut enregistrer un paiement', function () {
    $this->actingAs(utilisateurPaiementAvecRole(RoleUser::ADMINISTRATEUR));

    $this->post("/inscriptions/{$this->inscription->id}/paiement", donneesPaiement())
        ->assertSessionHasNoErrors();

    $this->assertDatabaseCount('paiements', 1);
});

test('Un paiement égal au reste solde l\'inscription', function () {
    creerPaiementExistant($this->inscription, 100000);

    $this->post("/inscriptions/{$this->inscription->id}/paiement", donneesPaiement([
        'montant' => PAIEMENT_MONTANT_TOTAL - 100000,
    ]))->assertSessionHasNoErrors();

    expect((int) Paiement::sum('montant'))->toBe(PAIEMENT_MONTANT_TOTAL);
});

test('Un montant nul, négatif ou décimal est refusé', function (mixed $montant) {
    $this->post("/inscriptions/{$this->inscription->id}/paiement", donneesPaiement(['montant' => $montant]))
        ->assertSessionHasErrors('montant');

    $this->assertDatabaseCount('paiements', 0);
})->with([
    'zéro' => [0],
    'négatif' => [-5000],
    'décimal' => [1000.5],
    'texte' => ['abc'],
]);

test('Une date de paiement invalide est refusée', function () {
    $this->post("/inscriptions/{$this->inscription->id}/paiement", donneesPaiement(['date_paiement' => 'pas-une-date']))
        ->assertSessionHasErrors('date_paiement');

    $this->assertDatabaseCount('paiements', 0);
});

test('Une référence déjà utilisée est refusée', function () {
    creerPaiementExistant($this->inscription, 10000, 'REF-DOUBLON');

    $this->post("/inscriptions/{$this->inscription->id}/paiement", donneesPaiement(['reference' => ' REF-DOUBLON ']))
        ->assertSessionHasErrors('reference');

    $this->assertDatabaseCount('paiements', 1);
});

test('Un montant supérieur au reste est refusé avec un message explicite', function () {
    creerPaiementExistant($this->inscription, 100000);

    $this->post("/inscriptions/{$this->inscription->id}/paiement", donneesPaiement([
        'montant' => PAIEMENT_MONTANT_TOTAL - 100000 + 1,
    ]))->assertSessionHasErrors(['montant' => 'Le montant saisi (65 001 FCFA) dépasse le reste à payer (65 000 FCFA).']);

    $this->assertDatabaseCount('paiements', 1);
});

test('Aucun paiement n\'est accepté sur une inscription soldée', function () {
    creerPaiementExistant($this->inscription, PAIEMENT_MONTANT_TOTAL);

    $this->post("/inscriptions/{$this->inscription->id}/paiement", donneesPaiement(['montant' => 1]))
        ->assertSessionHasErrors('montant');

    $this->assertDatabaseCount('paiements', 1);
});

test('Un paiement sur une inscription inexistante renvoie 404', function () {
    $this->post('/inscriptions/999999/paiement', donneesPaiement())->assertNotFound();

    $this->assertDatabaseCount('paiements', 0);
});

test('Un rôle non autorisé ne peut pas enregistrer de paiement', function (RoleUser $role) {
    $this->actingAs(utilisateurPaiementAvecRole($role));

    $this->post("/inscriptions/{$this->inscription->id}/paiement", donneesPaiement())->assertForbidden();

    $this->assertDatabaseCount('paiements', 0);
})->with([
    'secrétaire' => [RoleUser::SCOLARITE],
    'inspecteur pédagogique' => [RoleUser::INSPECTEUR_PEDAGOGIQUE],
    'professeur' => [RoleUser::PROFESSEUR],
]);

// ─── Suppression ──────────────────────────────────────────────────────────────

test('Un paiement peut être supprimé par l\'administrateur ou le comptable', function (RoleUser $role) {
    $paiement = creerPaiementExistant($this->inscription, 40000);

    $this->actingAs(utilisateurPaiementAvecRole($role));

    $this->from('/paiements')
        ->delete("/paiements/{$paiement->id}/delete")
        ->assertRedirect('/paiements')
        ->assertSessionHasNoErrors();

    $this->assertDatabaseMissing('paiements', ['id' => $paiement->id]);
})->with([
    'administrateur' => [RoleUser::ADMINISTRATEUR],
    'comptable' => [RoleUser::COMPTABLE],
]);

test('La suppression d\'un paiement est tracée dans l\'historique', function () {
    $paiement = creerPaiementExistant($this->inscription, 40000);

    $this->delete("/paiements/{$paiement->id}/delete");

    expect(ActivityLog::where('entite_type', 'Paiement')
        ->where('entite_id', (string) $paiement->id)
        ->where('action', TypeAction::SUPPRESSION->value)
        ->exists())->toBeTrue();
});

test('La suppression d\'un paiement libère le reste à payer', function () {
    $paiement = creerPaiementExistant($this->inscription, PAIEMENT_MONTANT_TOTAL);

    $this->delete("/paiements/{$paiement->id}/delete");

    $this->post("/inscriptions/{$this->inscription->id}/paiement", donneesPaiement(['montant' => 1000]))
        ->assertSessionHasNoErrors();

    $this->assertDatabaseCount('paiements', 1);
});

test('Un rôle non autorisé ne peut pas supprimer un paiement', function (RoleUser $role) {
    $paiement = creerPaiementExistant($this->inscription, 40000);

    $this->actingAs(utilisateurPaiementAvecRole($role));

    $this->delete("/paiements/{$paiement->id}/delete")->assertForbidden();

    $this->assertDatabaseHas('paiements', ['id' => $paiement->id]);
})->with([
    'secrétaire' => [RoleUser::SCOLARITE],
    'inspecteur pédagogique' => [RoleUser::INSPECTEUR_PEDAGOGIQUE],
    'professeur' => [RoleUser::PROFESSEUR],
]);

// ─── Export Excel (B9) ────────────────────────────────────────────────────────

test('L\'export Excel contient tous les paiements de l\'année, au-delà de 20', function () {
    foreach (range(1, 25) as $i) {
        creerPaiementExistant($this->inscription, 1000, "REF-EXPORT-{$i}");
    }

    // Paiement d'une autre année : exclu de l'export
    $autreInscription = Inscription::factory()->create([
        'annee_universitaire_id' => AnneeUniversitaire::factory()->create()->id,
    ]);
    creerPaiementExistant($autreInscription, 1000, 'REF-AUTRE-ANNEE');

    $export = new PaiementExport($this->inscription->annee_universitaire_id, 'all');
    $paiements = $export->query()->get();

    expect($paiements)->toHaveCount(25)
        ->and($paiements->pluck('reference'))->not->toContain('REF-AUTRE-ANNEE')
        ->and($paiements->first()->relationLoaded('inscription'))->toBeTrue();
});

test('Le comptable télécharge l\'export Excel des paiements', function () {
    Excel::fake();

    $this->get('/paiements/export?periode=all')->assertOk();

    Excel::assertDownloaded('Recap_des_paiements_all.xlsx');
});

// ─── Filtre « Mensuel » de la liste ───────────────────────────────────────────

test('Le filtre Mensuel de la liste exclut le même mois d\'une autre année', function () {
    creerPaiementExistant($this->inscription, 1000, 'REF-CE-MOIS');
    creerPaiementExistant($this->inscription, 1000, 'REF-ANNEE-PASSEE')
        ->update(['date_paiement' => now()->subYear()]);

    $this->get('/paiements?periode=Mensuel')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('paiement/Index', false)
            ->has('paiements.data', 1)
            ->where('paiements.data.0.reference', 'REF-CE-MOIS'));
});
