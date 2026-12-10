<?php

use App\Enums\TypeAction;
use App\Exports\ListeClasseExport;
use App\Models\ActivityLog;
use App\Models\AnneeUniversitaire;
use App\Models\Filiere;
use App\Models\Niveau;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use PhpOffice\PhpSpreadsheet\Spreadsheet;

uses(RefreshDatabase::class);

// ─── B17 : routes sans méthode ────────────────────────────────────────────────

test('Les routes de période sans méthode de contrôleur n\'existent plus', function () {
    expect(Route::has('periodes.create'))->toBeFalse()
        ->and(Route::has('periodes.show'))->toBeFalse()
        ->and(Route::has('periodes.edit'))->toBeTrue();
});

// ─── B18 : liste de classe Excel ──────────────────────────────────────────────

test('La liste de classe Excel affiche la filière et la classe en en-tête', function () {
    $niveau = Niveau::factory()->create([
        'nom' => 'BTS 1 FCGE',
        'filiere_id' => Filiere::factory()->create(['nom' => 'Finance Comptabilité'])->id,
    ]);
    $annee = AnneeUniversitaire::factory()->create(['libelle' => '2026-2027']);

    $feuille = (new Spreadsheet)->getActiveSheet();
    (new ListeClasseExport((string) $niveau->id, (string) $annee->id))->styles($feuille);

    expect($feuille->getCell('A3')->getValue())->toBe('ANNÉE ACADÉMIQUE : 2026-2027')
        ->and($feuille->getCell('A4')->getValue())->toBe('FILIÈRE : Finance Comptabilité   CLASSE : BTS 1 FCGE');
});

// ─── B20 : audit sans utilisateur connecté ────────────────────────────────────

test('Une création hors requête (console, seeder, queue) est tracée au nom du Système', function () {
    expect(Auth::check())->toBeFalse();

    $annee = AnneeUniversitaire::factory()->create();

    $log = ActivityLog::where('entite_id', (string) $annee->id)
        ->where('action', TypeAction::CREATION->value)
        ->first();

    expect($log)->not->toBeNull()
        ->and($log->user_id)->toBeNull()
        ->and($log->user_name)->toBe('Système');
});

// ─── B26 : down() des migrations ──────────────────────────────────────────────

test('Le rollback des migrations corrigées supprime bien les tables et la colonne', function () {
    $migration = fn (string $fichier) => require database_path("migrations/{$fichier}");

    $migration('2026_09_28_083959_add_user_id_coloumn_to_professeurs_table.php')->down();
    expect(Schema::hasColumn('professeurs', 'user_id'))->toBeFalse();

    $migration('2026_08_24_105253_create_bullettin_lignes_table.php')->down();
    expect(Schema::hasTable('bulletin_lignes'))->toBeFalse();

    Schema::withoutForeignKeyConstraints(function () use ($migration) {
        $migration('2025_11_19_105319_create_periode_acdemiques_table.php')->down();
    });
    expect(Schema::hasTable('periode_academiques'))->toBeFalse();
});
