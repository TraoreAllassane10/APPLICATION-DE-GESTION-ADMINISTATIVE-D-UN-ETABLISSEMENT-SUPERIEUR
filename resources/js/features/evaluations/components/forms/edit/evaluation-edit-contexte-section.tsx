import { Card } from '@/components/ui/card';
import { Evaluation } from '@/features/evaluations/types/evaluation.types';
import { BookOpen, CalendarDays, IdCard, LucideIcon } from 'lucide-react';

interface EvaluationEditContexteSectionProps {
    evaluation: Evaluation;
}

// La période arrive avec son année (relation `anneeAcademique` chargée par défaut côté serveur)
type PeriodeAvecAnnee = Evaluation['periode_academique'] & {
    annee_academique?: { libelle?: string } | null;
};

const CarteContexte = ({
    icone: Icone,
    libelle,
    valeur,
}: {
    icone: LucideIcon;
    libelle: string;
    valeur: string;
}) => (
    <Card className="h-full flex-row items-center gap-3 rounded-lg p-4 shadow-sm">
        <div className="flex size-9 shrink-0 items-center justify-center rounded bg-muted text-secondary-foreground">
            <Icone className="size-4" aria-hidden />
        </div>
        <div className="min-w-0">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                {libelle}
            </p>
            <p className="truncate font-semibold" title={valeur}>
                {valeur}
            </p>
        </div>
    </Card>
);

const EvaluationEditContexteSection = ({
    evaluation,
}: EvaluationEditContexteSectionProps) => {
    const enseignement = evaluation.enseignement;
    const periode = evaluation.periode_academique as
        | PeriodeAvecAnnee
        | undefined;

    const cours = enseignement?.cours?.nom ?? '—';
    const classes = (enseignement?.niveaux ?? [])
        .map((niveau) => niveau.nom)
        .join(', ');
    const annee = periode?.annee_academique?.libelle;

    return (
        <section
            aria-label="Contexte de l'évaluation"
            className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3"
        >
            <CarteContexte
                icone={BookOpen}
                libelle="Enseignement"
                valeur={classes ? `${cours} — ${classes}` : cours}
            />
            <CarteContexte
                icone={IdCard}
                libelle="Enseignant"
                valeur={enseignement?.professeur?.nom_prenom ?? '—'}
            />
            <CarteContexte
                icone={CalendarDays}
                libelle="Période académique"
                valeur={
                    periode?.libelle
                        ? annee
                            ? `${periode.libelle} — ${annee}`
                            : periode.libelle
                        : '—'
                }
            />
        </section>
    );
};

export default EvaluationEditContexteSection;
