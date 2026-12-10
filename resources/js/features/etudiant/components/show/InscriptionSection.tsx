import { Button } from '@/components/ui/button';
import { Inscription } from '@/features/inscription/types/inscription.types';
import { create, show } from '@/routes/inscriptions';
import { fmt } from '@/utils/util';
import { Link } from '@inertiajs/react';
import { ArrowRight, GraduationCap } from 'lucide-react';

interface InscriptionSectionProps {
    inscriptions: Inscription[];
}

const InscriptionSection = ({ inscriptions }: InscriptionSectionProps) => {
    return (
        <div className="flex flex-col gap-6">
            {inscriptions.length === 0 ? (
                <div className="flex items-start gap-3 rounded-xl border bg-card p-4">
                    <GraduationCap
                        className="mt-0.5 size-5 shrink-0 text-chart-3 dark:text-foreground"
                        aria-hidden="true"
                    />
                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-foreground">
                            Aucune inscription enregistrée pour cet étudiant.
                        </p>
                        <Link
                            href={create()}
                            className="w-fit text-sm font-medium text-primary underline hover:opacity-80"
                        >
                            Inscrire l'étudiant
                        </Link>
                    </div>
                </div>
            ) : (
                <ul className="flex flex-col gap-3">
                    {inscriptions.map((ins) => (
                        <li
                            key={ins.id}
                            className="flex flex-col justify-between gap-3 rounded-xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center"
                        >
                            <div className="flex flex-col gap-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-semibold text-chart-3 dark:text-foreground">
                                        {ins.annee.libelle}
                                    </span>
                                    {ins.niveaux.map((niveau) => (
                                        <span
                                            key={niveau.id}
                                            className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-foreground"
                                        >
                                            {niveau.nom}
                                        </span>
                                    ))}
                                    {ins.status && (
                                        <span className="text-xs font-medium text-muted-foreground">
                                            {ins.status}
                                        </span>
                                    )}
                                    {ins.type_inscription && (
                                        <span className="text-xs text-muted-foreground">
                                            · {ins.type_inscription}
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Montant total :{' '}
                                    <span className="font-medium text-foreground tabular-nums">
                                        {fmt(ins.montant_total)}
                                    </span>
                                </p>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href={show(ins.id)}>
                                    Voir l'inscription
                                    <ArrowRight aria-hidden="true" />
                                </Link>
                            </Button>
                        </li>
                    ))}
                </ul>
            )}

            <div className="flex justify-center">
                <Button variant="outline" asChild>
                    <Link href={create()}>
                        <GraduationCap aria-hidden="true" />
                        Nouvelle inscription
                    </Link>
                </Button>
            </div>
        </div>
    );
};

export default InscriptionSection;
