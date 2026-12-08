<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Suppression des tables de l'ancien module "emploi du temps" (aucun modèle ne les utilise).
 * Vérifier qu'elles sont vides et sauvegarder la base avant d'exécuter cette migration.
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // salles référence sites : la supprimer en premier
        Schema::dropIfExists('salles');
        Schema::dropIfExists('sites');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::create('sites', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->timestamps();
        });

        Schema::create('salles', function (Blueprint $table) {
            $table->id();
            $table->string("nom");

            $table->foreignId('site_id')->constrained()->cascadeOnDelete();
            $table->timestamps();

            $table->index("site_id");
        });
    }
};
