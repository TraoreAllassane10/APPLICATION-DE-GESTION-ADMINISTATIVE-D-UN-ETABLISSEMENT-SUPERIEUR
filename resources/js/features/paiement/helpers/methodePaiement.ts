// Méthodes proposées dans le formulaire d'encaissement.
// Le serveur accepte toujours un texte libre (max 50) : les anciens paiements restent valides.
export const METHODES_PAIEMENT = [
    'Espèces',
    'Wave',
    'Orange Money',
    'MTN MoMo',
    'Moov Money',
    'Virement',
    'Chèque',
] as const;

// La méthode a longtemps été saisie librement : on la reconnaît sans tenir compte de la casse.
export const couleurMethode = (methode: string) => {
    const m = methode.toLowerCase();
    if (m.includes('orange'))
        return 'bg-orange-100 text-orange-900 dark:bg-orange-500/15 dark:text-orange-300';
    if (m.includes('wave'))
        return 'bg-blue-50 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300';
    if (m.includes('mtn') || m.includes('momo'))
        return 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300';
    if (m.includes('moov'))
        return 'bg-pink-100 text-pink-800 dark:bg-pink-500/15 dark:text-pink-300';
    return 'bg-muted text-muted-foreground';
};
