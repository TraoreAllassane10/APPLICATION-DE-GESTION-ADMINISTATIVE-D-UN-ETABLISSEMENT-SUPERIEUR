import { Button } from '@/components/ui/button';
import DashbaordScolarite from '@/features/dashboard/components/DashbaordScolarite';
import DashboardAdmin from '@/features/dashboard/components/DashboardAdmin';
import BlocPedagogiqueSection from '@/features/dashboard/components/inspecteur/BlocPedagogiqueSection';
import StatCardDashboard from '@/features/dashboard/components/StatCardDashboard';
import {
    BlocPedagogique,
    RepartitionNiveau,
    StatFinanciere,
    StatGlobales,
} from '@/features/dashboard/types/dashboard.types';
import { Inscription } from '@/features/inscription/types/inscription.types';
import { Paiement } from '@/features/paiement/types/paiement.types';
import AppLayout from '@/layouts/app-layout';
import { create as evaluationsCreate } from '@/routes/evaluations';
import { create as inscriptionsCreate } from '@/routes/inscriptions';
import { Annee, Auth } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ClipboardPlus,
    GraduationCap,
    Network,
    Presentation,
    UserCheck,
    UserPlus,
} from 'lucide-react';

// Les props optionnelles ne sont envoyées qu'aux rôles autorisés (DashboardController)
interface DashboardProps {
    anneeActive: Annee;
    stats_globales: StatGlobales;
    repartitionNiveaux: RepartitionNiveau[];
    stats_financiere?: StatFinanciere;
    derniers_paiements?: Paiement[];
    dernieres_inscriptions?: Inscription[];
    pedagogie?: BlocPedagogique;
    auth: Auth;
    [key: string]: unknown;
}

// Teintes des carrés d'icône (couleurs de la charte)
const ICONE_PRIMAIRE = 'bg-primary/10 text-primary';
const ICONE_INFO =
    'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400';
const ICONE_ACCENT =
    'bg-amber-100 text-amber-900 dark:bg-amber-950/40 dark:text-amber-300';
const ICONE_SUCCES =
    'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400';

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

export default function Dashboard() {
    const {
        anneeActive,
        stats_globales,
        stats_financiere,
        derniers_paiements = [],
        dernieres_inscriptions = [],
        auth,
        repartitionNiveaux,
        pedagogie,
    } = usePage<DashboardProps>().props;

    const aLeRole = (nom: string) =>
        auth.user.roles?.some((role) => role.name === nom) ?? false;

    const isAdmin = aLeRole('Administrateur');
    const isComptable = aLeRole('Comptable');
    const isSecretaireScolarite = aLeRole('Secrétaire de scolarité');
    const isInspecteurPedagogique = aLeRole('Inspecteur pedagogique');

    const voitFinances = isAdmin || isComptable;
    const voitScolarite = !voitFinances && isSecretaireScolarite;
    const peutInscrire = isAdmin || isComptable || isSecretaireScolarite;
    const voitPedagogie = isAdmin || isInspecteurPedagogique;

    return (
        <AppLayout>
            <Head title="Tableau de bord" />

            <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
                {/* Titre & action principale */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-chart-3 sm:text-3xl dark:text-foreground">
                            Tableau de bord
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Vue d'ensemble de l'année {anneeActive.libelle}
                        </p>
                    </div>

                    {isInspecteurPedagogique && !peutInscrire && (
                        <Button asChild>
                            <Link href={evaluationsCreate()}>
                                <ClipboardPlus aria-hidden="true" />
                                Nouvelle évaluation
                            </Link>
                        </Button>
                    )}

                    {peutInscrire && (
                        <Button asChild>
                            <Link href={inscriptionsCreate()}>
                                <UserPlus aria-hidden="true" />
                                Inscrire un étudiant
                            </Link>
                        </Button>
                    )}
                </div>

                {/* Indicateurs clés (administration, comptabilité, scolarité) */}
                {(voitFinances || voitScolarite) && (
                    <section
                        aria-label="Indicateurs clés"
                        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
                    >
                        <StatCardDashboard
                            label="Alumnis"
                            value={stats_globales.totalEtudiants}
                            sub="Fichier général"
                            icon={GraduationCap}
                            iconClassName={ICONE_PRIMAIRE}
                        />
                        <StatCardDashboard
                            label="Inscriptions"
                            value={stats_globales.totalInscriptions}
                            sub={anneeActive.libelle}
                            icon={UserCheck}
                            iconClassName={ICONE_INFO}
                        />
                        <StatCardDashboard
                            label="Enseignants"
                            value={stats_globales.totalEnseignants}
                            sub="Tous les enseignants"
                            icon={Presentation}
                            iconClassName={ICONE_ACCENT}
                        />
                        <StatCardDashboard
                            label="Filières actives"
                            value={stats_globales.totalFilieres}
                            sub={pluriel(stats_globales.totalClasses, 'classe')}
                            icon={Network}
                            iconClassName={ICONE_SUCCES}
                        />
                    </section>
                )}

                {voitFinances && stats_financiere && (
                    <DashboardAdmin
                        anneeActive={anneeActive.libelle}
                        taux={stats_financiere.tauxRecouvrement}
                        stats_financiere={stats_financiere}
                        repartitionNiveaux={repartitionNiveaux}
                        dernieres_inscriptions={dernieres_inscriptions}
                        derniers_paiements={derniers_paiements}
                    />
                )}

                {voitScolarite && (
                    <DashbaordScolarite
                        repartitionNiveaux={repartitionNiveaux}
                        dernieres_inscriptions={dernieres_inscriptions}
                    />
                )}

                {/* Bloc pédagogique : sous le bloc financier pour l'administrateur */}
                {voitPedagogie && pedagogie && (
                    <BlocPedagogiqueSection pedagogie={pedagogie} />
                )}
            </div>
        </AppLayout>
    );
}
