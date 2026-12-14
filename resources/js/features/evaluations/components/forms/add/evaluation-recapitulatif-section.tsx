import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Enseignement } from '@/features/enseignement/types/enseignement.types';
import { createEvaluationData } from '@/features/evaluations/validations/createEvaluationSchema';
import { Fragment } from 'react';

interface EvaluationRecapitulatifSectionProps {
    values: createEvaluationData;
    selectedEnseignement?: Enseignement;
}

const EvaluationRecapitulatifSection = ({
    values,
    selectedEnseignement,
}: EvaluationRecapitulatifSectionProps) => {
    const lignes = [
        { libelle: 'Enseignement', valeur: selectedEnseignement?.cours?.nom },
        {
            libelle: 'Professeur',
            valeur: selectedEnseignement?.professeur?.nom_prenom,
        },
        { libelle: 'Évaluation', valeur: values.titre },
        { libelle: 'Coefficient', valeur: values.coefficient },
        { libelle: 'Note maximale', valeur: values.note_maximale },
    ];

    return (
        <Card
            role="region"
            aria-labelledby="titre-recapitulatif"
            className="gap-4 rounded-lg border-dashed p-6 shadow-sm"
        >
            <div>
                <h2
                    id="titre-recapitulatif"
                    className="text-lg font-semibold text-chart-3 dark:text-foreground"
                >
                    Récapitulatif
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Vérifiez les informations avant de créer l'évaluation.
                </p>
            </div>

            <dl className="space-y-3 text-sm">
                {lignes.map((ligne, index) => (
                    <Fragment key={ligne.libelle}>
                        {index > 0 && <Separator />}
                        <div className="flex items-center justify-between gap-4">
                            <dt className="text-muted-foreground">
                                {ligne.libelle}
                            </dt>
                            <dd className="text-right font-medium tabular-nums">
                                {ligne.valeur ?? '—'}
                            </dd>
                        </div>
                    </Fragment>
                ))}
            </dl>
        </Card>
    );
};

export default EvaluationRecapitulatifSection;
