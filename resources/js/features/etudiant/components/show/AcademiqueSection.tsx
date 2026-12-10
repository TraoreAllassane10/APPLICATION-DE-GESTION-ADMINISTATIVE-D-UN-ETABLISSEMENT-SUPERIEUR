import { edit } from '@/routes/etudiants';
import { Link } from '@inertiajs/react';
import { BookOpen, Calendar, FileText, Hash } from 'lucide-react';
import { Etudiant } from '../../types/etudiant.types';
import InfoRow from '../InfoRow';
import Section from '../Section';

const AcademiqueSection = ({ etudiant }: { etudiant: Etudiant }) => {
    const vide =
        !etudiant.etablissement_origine &&
        !etudiant.serie_bac &&
        !etudiant.annee_obtention_bac &&
        !etudiant.numero_table_bac;

    if (vide) {
        return (
            <div className="flex items-start gap-3 rounded-xl border bg-card p-4">
                <BookOpen
                    className="mt-0.5 size-5 shrink-0 text-chart-3 dark:text-foreground"
                    aria-hidden="true"
                />
                <div className="flex flex-col gap-1">
                    <p className="text-sm text-foreground">
                        Aucune information académique renseignée.
                    </p>
                    <Link
                        href={edit(etudiant.ip)}
                        className="w-fit text-sm font-medium text-primary underline hover:opacity-80"
                    >
                        Compléter le profil
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <Section title="Baccalauréat">
            <InfoRow
                icon={BookOpen}
                label="Établissement d'origine"
                value={etudiant.etablissement_origine}
            />
            <InfoRow icon={FileText} label="Série" value={etudiant.serie_bac} />
            <InfoRow
                icon={Calendar}
                label="Année d'obtention"
                numerique
                value={etudiant.annee_obtention_bac}
            />
            <InfoRow
                icon={Hash}
                label="N° de table BAC"
                numerique
                value={etudiant.numero_table_bac}
            />
        </Section>
    );
};

export default AcademiqueSection;
