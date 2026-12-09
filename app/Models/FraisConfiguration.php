<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FraisConfiguration extends Model
{
    /** @use HasFactory<\Database\Factories\FraisConfigurationFactory> */
    use HasFactory;

    protected $fillable = ['type', 'montant', 'annee_universitaire_id'];

    protected $casts = [
        'montant' => 'integer',
    ];

    public function annee()
    {
        return $this->belongsTo(AnneeUniversitaire::class, 'annee_universitaire_id');
    }
}
