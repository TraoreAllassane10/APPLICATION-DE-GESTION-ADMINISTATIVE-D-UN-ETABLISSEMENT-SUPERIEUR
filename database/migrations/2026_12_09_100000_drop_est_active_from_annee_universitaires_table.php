<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Supprime la colonne vestige `annee_universitaires.estActive` (C3).
 * L'année de travail est propre à chaque utilisateur (`users.annee_active`) ; estActive n'était plus lue.
 * ⚠️ Sauvegarder la base avant d'exécuter la migration.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('annee_universitaires', 'estActive')) {
            Schema::table('annee_universitaires', function (Blueprint $table) {
                $table->dropColumn('estActive');
            });
        }
    }

    public function down(): void
    {
        if (! Schema::hasColumn('annee_universitaires', 'estActive')) {
            Schema::table('annee_universitaires', function (Blueprint $table) {
                $table->boolean('estActive')->default(0);
            });
        }
    }
};
