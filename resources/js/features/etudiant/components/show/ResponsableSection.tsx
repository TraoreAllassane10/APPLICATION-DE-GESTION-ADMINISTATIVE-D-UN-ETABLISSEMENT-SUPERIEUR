import { edit } from '@/routes/etudiants';
import { Link } from '@inertiajs/react';
import { Briefcase, Phone, User, Users } from 'lucide-react';
import { Etudiant } from '../../types/etudiant.types';
import InfoRow from '../InfoRow';
import Section from '../Section';

const ResponsableSection = ({ etudiant }: { etudiant: Etudiant }) => {
    if (!etudiant.nom_responsable) {
        return (
            <div className="flex items-start gap-3 rounded-xl border bg-card p-4">
                <Users
                    className="mt-0.5 size-5 shrink-0 text-chart-3 dark:text-foreground"
                    aria-hidden="true"
                />
                <div className="flex flex-col gap-1">
                    <p className="text-sm text-foreground">
                        Aucun responsable renseigné.
                    </p>
                    <Link
                        href={edit(etudiant.ip)}
                        className="w-fit text-sm font-medium text-primary underline hover:opacity-80"
                    >
                        Ajouter un responsable
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <Section title="Contact d'urgence">
            <InfoRow
                icon={Users}
                label="Type"
                value={etudiant.type_responsable}
            />
            <InfoRow icon={User} label="Nom" value={etudiant.nom_responsable} />
            <InfoRow
                icon={Phone}
                label="Téléphone"
                numerique
                value={etudiant.numero_responsable}
            />
            <InfoRow
                icon={Briefcase}
                label="Profession"
                value={etudiant.profession_responsable}
            />
        </Section>
    );
};

export default ResponsableSection;
