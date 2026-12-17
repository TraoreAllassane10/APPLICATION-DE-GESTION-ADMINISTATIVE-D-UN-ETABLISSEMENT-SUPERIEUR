// De la meilleure à la plus faible (mêmes libellés que les mentions du bulletin)
export const appreciations = [
    'Très bien',
    'Bien',
    'Assez bien',
    'Passable',
    'Insuffisant',
    'Médiocre',
];

/**
 * Appréciation suggérée d'après la moyenne sur 20, avec les seuils des mentions du bulletin
 * (16, 14, 12, 10, 8). L'enseignant reste libre de choisir une autre appréciation.
 */
export const appreciationSuggeree = (moyenne: number | null): string | null => {
    if (moyenne === null) return null;
    if (moyenne >= 16) return 'Très bien';
    if (moyenne >= 14) return 'Bien';
    if (moyenne >= 12) return 'Assez bien';
    if (moyenne >= 10) return 'Passable';
    if (moyenne >= 8) return 'Insuffisant';
    return 'Médiocre';
};
