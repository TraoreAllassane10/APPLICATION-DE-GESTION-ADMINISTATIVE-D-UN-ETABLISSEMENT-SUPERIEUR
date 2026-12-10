import {
    BadgeCheck,
    Calendar,
    Clock,
    Globe,
    Hash,
    IdCard,
    Languages,
    MapPin,
    User,
} from 'lucide-react';
import { Etudiant } from '../../types/etudiant.types';
import InfoRow from '../InfoRow';
import Section from '../Section';

const ProfilSection = ({ etudiant }: { etudiant: Etudiant }) => {
    return (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            <Section title="État civil">
                <InfoRow
                    icon={User}
                    label="Nom complet"
                    value={`${etudiant.civilite} ${etudiant.nom} ${etudiant.prenom}`}
                />
                <InfoRow
                    icon={Calendar}
                    label="Date de naissance"
                    numerique
                    value={new Date(etudiant.date_naissance).toLocaleDateString(
                        'fr-FR',
                    )}
                />
                <InfoRow
                    icon={MapPin}
                    label="Lieu de naissance"
                    value={etudiant.lieu_naissance}
                />
                <InfoRow
                    icon={Globe}
                    label="Nationalité"
                    value={etudiant.nationnalite}
                />
                <InfoRow
                    icon={Languages}
                    label="Pays de résidence"
                    value={etudiant.pays_residence}
                />
            </Section>

            <Section title="Identifiant">
                <InfoRow
                    icon={Hash}
                    label="IP (identifiant permanent)"
                    numerique
                    value={etudiant.identifiant_permanent ?? 'Aucun'}
                />
                <InfoRow
                    icon={IdCard}
                    label="Matricule secondaire"
                    numerique
                    value={etudiant.matricule_secondaire}
                />
                <InfoRow
                    icon={BadgeCheck}
                    label="Statut"
                    value={etudiant.statut}
                />
                <InfoRow
                    icon={Clock}
                    label="Enregistré le"
                    value={new Date(etudiant.created_at).toLocaleDateString(
                        'fr-FR',
                        {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                        },
                    )}
                />
            </Section>
        </div>
    );
};

export default ProfilSection;
