<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Migration de données (aucun changement de schéma).
 *
 * Avant le 17/12/2026, un changement de rang ou d'effectif ne marquait pas le PDF
 * à régénérer : des PDF en cache peuvent afficher un rang périmé.
 * On marque tous les bulletins à régénérer ; chaque PDF sera recréé à son prochain
 * téléchargement. Idempotente : la relancer ne change rien.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('bulletins')->update(['is_changed' => true]);
    }

    public function down(): void
    {
        // Rien à annuler : il s'agit seulement d'invalider un cache.
    }
};
