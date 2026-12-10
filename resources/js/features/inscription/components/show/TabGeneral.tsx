import InfoRow from '@/features/etudiant/components/InfoRow';
import Section from '@/features/etudiant/components/Section';
import StatutBadge from '@/features/etudiant/components/StatutBadge';
import { show as etudiantShow } from '@/routes/etudiants';
import { formatDate } from '@/utils/date';
import { fmt } from '@/utils/util';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BadgePercent,
    Calendar,
    CalendarCheck,
    FileText,
    GraduationCap,
    Hash,
    Layers,
    Mail,
    MapPin,
    Phone,
    Receipt,
    User,
    Wallet,
} from 'lucide-react';
import { Inscription } from '../../types/inscription.types';

interface TabGeneralProps {
    ins: Inscription;
    voitFinances: boolean;
    voitDossierEtudiant: boolean;
}

// Date en DD/MM/YYYY, ou null si absente (la ligne est alors masquée)
const dateFr = (valeur?: string | null) =>
    valeur ? formatDate(new Date(valeur)) : null;

export default function TabGeneral({
    ins,
    voitFinances,
    voitDossierEtudiant,
}: TabGeneralProps) {
    const etudiant = ins.etudiant;
    const niveaux = ins.niveaux ?? [];
    const filiere = niveaux[0]?.filiere?.nom ?? null;

    const naissance = [
        dateFr(etudiant?.date_naissance),
        etudiant?.lieu_naissance,
    ]
        .filter(Boolean)
        .join(' à ');

    // Réduction : montant fixe prioritaire, sinon taux (règle de l'inscription)
    const reduction =
        ins.montant_reduction && ins.montant_reduction > 0
            ? fmt(ins.montant_reduction)
            : ins.taux_reduction > 0
              ? `${ins.taux_reduction} %`
              : 'Aucune';

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="flex flex-col gap-3">
                <Section title="Étudiant">
                    <InfoRow
                        icon={User}
                        label="Nom complet"
                        value={`${etudiant?.nom ?? ''} ${etudiant?.prenom ?? ''}`.trim()}
                    />
                    <InfoRow
                        icon={Hash}
                        label="Identifiant permanent"
                        value={etudiant?.identifiant_permanent ?? etudiant?.ip}
                        numerique
                    />
                    {etudiant?.statut && (
                        <div className="flex items-center gap-3 p-4">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                                <GraduationCap
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    Statut
                                </p>
                                <div className="mt-1">
                                    <StatutBadge statut={etudiant.statut} />
                                </div>
                            </div>
                        </div>
                    )}
                    <InfoRow
                        icon={MapPin}
                        label="Naissance"
                        value={naissance}
                        numerique
                    />
                    <InfoRow
                        icon={Mail}
                        label="Email"
                        value={etudiant?.email}
                    />
                    <InfoRow
                        icon={Phone}
                        label="Téléphone"
                        value={etudiant?.contacts}
                        numerique
                    />
                </Section>

                {voitDossierEtudiant && etudiant?.ip && (
                    <Link
                        href={etudiantShow(etudiant.ip).url}
                        className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                        Voir le dossier étudiant
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                )}
            </div>

            <div className="flex flex-col gap-6">
                <Section title="Inscription">
                    <InfoRow
                        icon={Calendar}
                        label="Année académique"
                        value={ins.annee?.libelle}
                        numerique
                    />
                    <InfoRow icon={Layers} label="Filière" value={filiere} />
                    {niveaux.length > 0 && (
                        <div className="flex items-center gap-3 p-4">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                                <GraduationCap
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    {niveaux.length > 1 ? 'Niveaux' : 'Niveau'}
                                </p>
                                <div className="mt-1 flex flex-wrap gap-1.5">
                                    {niveaux.map((niveau) => (
                                        <span
                                            key={niveau.id}
                                            className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground"
                                        >
                                            {niveau.nom}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                    <InfoRow
                        icon={FileText}
                        label="Type d'inscription"
                        value={ins.type_inscription}
                    />
                    <InfoRow
                        icon={CalendarCheck}
                        label="Date d'inscription"
                        value={dateFr(ins.date)}
                        numerique
                    />
                </Section>

                {voitFinances && (
                    <Section title="Conditions financières">
                        <InfoRow
                            icon={Receipt}
                            label="Scolarité (après réduction)"
                            value={fmt(Number(ins.montant_scolarite ?? 0))}
                            numerique
                        />
                        <InfoRow
                            icon={Receipt}
                            label="Frais annexes"
                            value={fmt(Number(ins.frais_annexe ?? 0))}
                            numerique
                        />
                        <InfoRow
                            icon={BadgePercent}
                            label="Réduction"
                            value={reduction}
                            numerique
                        />
                        <InfoRow
                            icon={Wallet}
                            label="Total à payer"
                            value={fmt(Number(ins.montant_total ?? 0))}
                            numerique
                        />
                    </Section>
                )}
            </div>
        </div>
    );
}
