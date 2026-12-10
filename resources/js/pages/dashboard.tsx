import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import DashbaordPedagogie from '@/features/dashboard/components/DashbaordPedagogie';
import DashbaordScolarite from '@/features/dashboard/components/DashbaordScolarite';
import DashboardAdmin from '@/features/dashboard/components/DashboardAdmin';
import StatCardDashboard from '@/features/dashboard/components/StatCardDashboard';
import {
    RepartitionNiveau,
    StatFinanciere,
    StatGlobales,
} from '@/features/dashboard/types/dashboard.types';
import { Evaluation } from '@/features/evaluations/types/evaluation.types';
import { Inscription } from '@/features/inscription/types/inscription.types';
import { Paiement } from '@/features/paiement/types/paiement.types';
import AppLayout from '@/layouts/app-layout';
import { evaluations } from '@/routes';
import { create as inscriptionsCreate } from '@/routes/inscriptions';
import { Annee, Auth } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ClipboardList,
    GraduationCap,
    Layers,
    Network,
    Presentation,
    UserCheck,
    UserPlus,
} from 'lucide-react';

interface DashboardProps {
    anneeActive: Annee;
    stats_globales: StatGlobales;
    stats_financiere: StatFinanciere;
    derniers_paiements: Paiement[];
    dernieres_inscriptions: Inscription[];
    repartitionNiveaux: RepartitionNiveau[];
    dernieres_evaluations: Evaluation[];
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
        derniers_paiements,
        dernieres_inscriptions,
        auth,
        repartitionNiveaux,
        dernieres_evaluations,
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

                {voitFinances && (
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

                {isInspecteurPedagogique && (
                    <>
                        <section
                            aria-label="Indicateurs pédagogiques"
                            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
                        >
                            <StatCardDashboard
                                label="Classes"
                                value={stats_globales.totalClasses}
                                icon={GraduationCap}
                                iconClassName={ICONE_PRIMAIRE}
                            />
                            <StatCardDashboard
                                label="Filières"
                                value={stats_globales.totalFilieres}
                                icon={Layers}
                                iconClassName={ICONE_SUCCES}
                            />
                            <StatCardDashboard
                                label="Enseignants"
                                value={stats_globales.totalEnseignants}
                                icon={Presentation}
                                iconClassName={ICONE_ACCENT}
                            />
                        </section>

                        <DashbaordPedagogie
                            repartitionNiveaux={repartitionNiveaux}
                        />

                        <Card className="gap-4 p-6 shadow-sm">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-semibold text-foreground">
                                        Dernières évaluations reçues
                                    </h2>
                                    <p className="text-sm text-muted-foreground">
                                        Les 5 dernières évaluations que vous
                                        avez reçues
                                    </p>
                                </div>
                                <Link
                                    href={evaluations()}
                                    className="text-sm font-medium text-primary hover:underline"
                                >
                                    Tout voir
                                </Link>
                            </div>

                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted hover:bg-muted">
                                        <TableHead>Titre</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Note maximale</TableHead>
                                        <TableHead>Coefficient</TableHead>
                                        <TableHead>Matière</TableHead>
                                        <TableHead>Période</TableHead>
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {dernieres_evaluations.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={7}
                                                className="h-40 text-center"
                                            >
                                                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                    <ClipboardList
                                                        className="size-10 opacity-20"
                                                        aria-hidden="true"
                                                    />
                                                    <p className="text-sm">
                                                        Aucune évaluation
                                                        trouvée.
                                                    </p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        dernieres_evaluations.map(
                                            (evaluation) => (
                                                <TableRow key={evaluation.id}>
                                                    <TableCell className="font-medium">
                                                        {evaluation.titre}
                                                    </TableCell>
                                                    <TableCell>
                                                        {evaluation.type}
                                                    </TableCell>
                                                    <TableCell className="tabular-nums">
                                                        {evaluation.date}
                                                    </TableCell>
                                                    <TableCell className="tabular-nums">
                                                        {
                                                            evaluation.note_maximale
                                                        }
                                                    </TableCell>
                                                    <TableCell className="tabular-nums">
                                                        {evaluation.coefficient}
                                                    </TableCell>
                                                    <TableCell>
                                                        {
                                                            evaluation
                                                                .enseignement
                                                                .cours.nom
                                                        }
                                                    </TableCell>
                                                    <TableCell>
                                                        {
                                                            evaluation
                                                                .periode_academique
                                                                .libelle
                                                        }
                                                    </TableCell>
                                                </TableRow>
                                            ),
                                        )
                                    )}
                                </TableBody>
                            </Table>
                        </Card>
                    </>
                )}
            </div>
        </AppLayout>
    );
}
