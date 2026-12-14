export function formatNote(valeur: number | null): string {
    if (valeur === null) return 'NC';
    return valeur.toFixed(2);
}

export const formatAppreciation = (appreciation: string) => {
    switch (appreciation) {
        case 'Insuffisant':
            return 'bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-300';
        case 'Médiocre':
            return 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
        case 'Passable':
            return 'bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300';
        case 'Bien':
            return 'bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-300';
        case 'Assez bien':
            return 'bg-orange-50 text-orange-800 dark:bg-orange-950 dark:text-orange-300';
        case 'Très bien':
            return 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
        default:
            return 'bg-purple-50 text-purple-800 dark:bg-purple-950 dark:text-purple-300';
    }
};
