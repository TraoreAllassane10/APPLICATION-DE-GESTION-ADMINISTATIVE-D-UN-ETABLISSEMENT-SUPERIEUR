<?php

use App\Modules\Moyenne\Services\CalculMoyenneService;

// Ligne de calcul : la valeur stockée vaut note × coefficient (null si absent ou non saisie)
function ligneNote(?float $note, int $coefficient = 1, int $noteMaximale = 20, bool $absent = false): array
{
    return [
        'coefficient' => $coefficient,
        'note_maximale' => $noteMaximale,
        'valeur' => $note === null ? null : $note * $coefficient,
        'est_absent' => $absent,
    ];
}

test('Une note de 0 compte dans la moyenne', function () {
    $resultat = (new CalculMoyenneService)->calculer([
        ligneNote(0),
        ligneNote(16),
    ]);

    expect($resultat['moyenne'])->toBe(8.0);
});

test('Une moyenne composée uniquement de 0 vaut 0 et non null', function () {
    $resultat = (new CalculMoyenneService)->calculer([ligneNote(0, 2)]);

    expect($resultat['moyenne'])->toBe(0.0);
});

test('Une absence est exclue du calcul', function () {
    $resultat = (new CalculMoyenneService)->calculer([
        ligneNote(null, absent: true),
        ligneNote(14),
    ]);

    expect($resultat['moyenne'])->toBe(14.0)
        ->and($resultat['diviseur'])->toBe(1.0);
});

test('Une absence avec une valeur résiduelle reste exclue', function () {
    $resultat = (new CalculMoyenneService)->calculer([
        ['coefficient' => 1, 'note_maximale' => 20, 'valeur' => 5, 'est_absent' => true],
        ligneNote(12),
    ]);

    expect($resultat['moyenne'])->toBe(12.0);
});

test('Une note non saisie est exclue du calcul', function () {
    $resultat = (new CalculMoyenneService)->calculer([
        ligneNote(null),
        ligneNote(10),
    ]);

    expect($resultat['moyenne'])->toBe(10.0);
});

test('Sans aucune note comptée la moyenne vaut null', function () {
    $service = new CalculMoyenneService;

    expect($service->calculer([])['moyenne'])->toBeNull()
        ->and($service->calculer([ligneNote(null, absent: true)])['moyenne'])->toBeNull();
});

test('Les coefficients des évaluations pondèrent la moyenne', function () {
    // (10 × 1 + 16 × 2) / 3 = 14
    $resultat = (new CalculMoyenneService)->calculer([
        ligneNote(10, 1),
        ligneNote(16, 2),
    ]);

    expect($resultat['moyenne'])->toBe(14.0)
        ->and($resultat['total'])->toBe(42.0)
        ->and($resultat['diviseur'])->toBe(3.0);
});

test('Une note sur 10 est ramenée sur 20', function () {
    $resultat = (new CalculMoyenneService)->calculer([ligneNote(7, 1, 10)]);

    expect($resultat['moyenne'])->toBe(14.0);
});

test('Un mélange de barèmes /10 et /20 avec coefficients donne une moyenne sur 20', function () {
    // /10 coef 2 : 8/10 = 16/20 ; /20 coef 1 : 10/20
    // (8 × 2 + 10 × 1) / (2 × 0,5 + 1) = 26 / 2 = 13
    $resultat = (new CalculMoyenneService)->calculer([
        ligneNote(8, 2, 10),
        ligneNote(10, 1, 20),
    ]);

    expect($resultat['moyenne'])->toBe(13.0);
});

test('Une valeur décimale provenant de la base (chaîne) est prise en compte, y compris 0.00', function () {
    $resultat = (new CalculMoyenneService)->calculer([
        ['coefficient' => 1, 'note_maximale' => 20, 'valeur' => '0.00', 'est_absent' => 0],
        ['coefficient' => 1, 'note_maximale' => 20, 'valeur' => '15.00', 'est_absent' => 0],
    ]);

    expect($resultat['moyenne'])->toBe(7.5);
});

test('La moyenne est arrondie à deux décimales', function () {
    // (10 + 10 + 11) / 3 = 10,333…
    $resultat = (new CalculMoyenneService)->calculer([
        ligneNote(10),
        ligneNote(10),
        ligneNote(11),
    ]);

    expect($resultat['moyenne'])->toBe(10.33);
});
