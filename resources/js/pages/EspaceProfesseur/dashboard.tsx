import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    DescriptionPeriode,
    SelecteurPeriode,
} from '@/features/dashboard/components/PeriodeDashboardEntete';
import StatCardDashboard from '@/features/dashboard/components/StatCardDashboard';
import AlertesPedagogiquesCard, {
    ActionsAlertes,
    parametres,
} from '@/features/dashboard/components/inspecteur/AlertesPedagogiquesCard';
import DernieresEvaluationsCard from '@/features/dashboard/components/inspecteur/DernieresEvaluationsCard';
import MesClassesCard from '@/features/dashboard/components/professeur/MesClassesCard';
import { TableauProfesseur } from '@/features/dashboard/types/dashboard.types';
import AppLayout from '@/layouts/app-layout';
import { dashboard, evaluations, moyennes } from '@/routes/professeur';
import { create as evaluationsCreate } from '@/routes/professeur/evaluations';
import { create as notesCreate } from '@/routes/professeur/notes';
import { BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    BookOpen,
    CalendarRange,
    ClipboardList,
    ClipboardPen,
    MessageSquareText,
    PenLine,
    Plus,
    TrendingUp,
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Tableau de bord', href: dashboard().url },
];

interface DashboardProfesseurProps {
    nomProfesseur: string;
    tableau: TableauProfesseur;
    [key: string]: unknown;
}

// Teintes des carrés d'icône (mêmes couleurs que le tableau de bord de l'inspecteur)
const ICONE_PRIMAIRE = 'bg-primary/10 text-primary';
const ICONE_INFO =
    'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400';
const ICONE_ACCENT =
    'bg-amber-100 text-amber-900 dark:bg-amber-950/40 dark:text-amber-300';
const ICONE_SUCCES =
    'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400';

// Liens des alertes « À traiter », vers les pages de l'espace enseignant
const ACTIONS_PROFESSEUR: ActionsAlertes = {
    enseignements_sans_evaluation: {
        icone: BookOpen,
        libelleAction: 'Créer une évaluation',
        lienElement: (element, periode) =>
            evaluationsCreate(
                parametres({ enseignement: element.id, periode }),
            ),
        lienListe: (periode) => evaluationsCreate(parametres({ periode })),
    },
    notes_incompletes: {
        icone: ClipboardPen,
        libelleAction: 'Saisir les notes',
        lienElement: (element) => notesCreate(element.id),
        lienListe: (periode) =>
            evaluations(parametres({ periode, saisie: 'incomplete' })),
    },
    appreciations_manquantes: {
        icone: MessageSquareText,
        libelleAction: 'Saisir les appréciations',
        lienElement: (element, periode) =>
            moyennes(
                parametres({
                    classe: element.classeId ?? null,
                    enseignement: element.id,
                    periode,
                }),
            ),
        lienListe: () => moyennes(),
    },
};

const formatMoyenne = (moyenne: number) =>
    new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(
        moyenne,
    );

const changerPeriode = (id: number) => {
    router.get(
        dashboard().url,
        { periode: id },
        {
            only: ['tableau'],
            preserveState: true,
            preserveScroll: true,
            replace: true,
        },
    );
};

export default function DashboardProfesseur() {
    const { nomProfesseur, tableau } =
        usePage<DashboardProfesseurProps>().props;
    const {
        periodes,
        periode,
        indicateurs,
        alertes,
        classes,
        dernieresEvaluations,
    } = tableau;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tableau de bord - Enseignant" />

            <div className="space-y-6 p-4 sm:p-6 lg:p-8">
                {/* En-tête : salutation, période affichée et actions */}
                <section className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                            Bonjour, {nomProfesseur}
                        </h1>
                        {periode ? (
                            <DescriptionPeriode periode={periode} />
                        ) : (
                            <p className="mt-1 text-sm text-muted-foreground">
                                Vue d’ensemble de vos enseignements de l’année
                            </p>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <SelecteurPeriode
                            periodes={periodes}
                            periodeId={periode?.id ?? null}
                            onChange={changerPeriode}
                        />
                        <Button asChild>
                            <Link
                                href={evaluationsCreate(
                                    parametres({
                                        periode: periode?.id ?? null,
                                    }),
                                )}
                            >
                                <Plus aria-hidden="true" />
                                Nouvelle évaluation
                            </Link>
                        </Button>
                    </div>
                </section>

                {/* Indicateurs */}
                <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCardDashboard
                        label="Mes cours"
                        value={`${indicateurs.cours.matieres} matière${indicateurs.cours.matieres > 1 ? 's' : ''}`}
                        sub={`${indicateurs.cours.classes} classe${indicateurs.cours.classes > 1 ? 's' : ''}`}
                        icon={BookOpen}
                        iconClassName={ICONE_ACCENT}
                    />
                    <StatCardDashboard
                        label="Évaluations"
                        value={indicateurs.evaluations?.total ?? '—'}
                        sub={
                            !indicateurs.evaluations
                                ? 'Aucune période définie'
                                : indicateurs.evaluations.sansNote > 0
                                  ? `${indicateurs.evaluations.sansNote} sans aucune note`
                                  : 'Toutes ont des notes'
                        }
                        icon={ClipboardList}
                        iconClassName={ICONE_PRIMAIRE}
                    />
                    <StatCardDashboard
                        label="Saisie des notes"
                        value={
                            indicateurs.saisie?.taux == null
                                ? '—'
                                : `${indicateurs.saisie.taux} %`
                        }
                        sub={
                            indicateurs.saisie &&
                            indicateurs.saisie.attendues > 0
                                ? `${indicateurs.saisie.saisies} / ${indicateurs.saisie.attendues} notes saisies`
                                : 'Aucune note attendue'
                        }
                        icon={PenLine}
                        iconClassName={ICONE_INFO}
                    />
                    <StatCardDashboard
                        label="Moyenne de mes classes"
                        value={
                            indicateurs.resultats?.moyenne == null
                                ? 'En attente'
                                : formatMoyenne(indicateurs.resultats.moyenne)
                        }
                        sub={
                            indicateurs.resultats?.tauxReussite == null
                                ? 'Aucune moyenne calculée'
                                : `${indicateurs.resultats.tauxReussite} % de moyennes ≥ 10`
                        }
                        icon={TrendingUp}
                        iconClassName={ICONE_SUCCES}
                    />
                </section>

                {!periode ? (
                    // Aucune période : rien à mesurer sur un semestre
                    <Card className="items-center gap-3 p-10 text-center shadow-sm">
                        <CalendarRange
                            className="size-10 text-muted-foreground opacity-40"
                            aria-hidden="true"
                        />
                        <p className="text-sm text-muted-foreground">
                            Aucune période n’est encore définie pour cette
                            année. Le suivi de vos évaluations s’affichera dès
                            qu’un semestre sera créé par l’administration.
                        </p>
                    </Card>
                ) : (
                    <>
                        <AlertesPedagogiquesCard
                            alertes={alertes}
                            periodeId={periode.id}
                            actions={ACTIONS_PROFESSEUR}
                        />

                        <MesClassesCard classes={classes} />

                        <DernieresEvaluationsCard
                            dernieresEvaluations={dernieresEvaluations}
                            lienListe={evaluations(
                                parametres({ periode: periode.id }),
                            )}
                            lienNotes={(id) => notesCreate(id)}
                            libelleAction="Saisir les notes"
                        />
                    </>
                )}
            </div>
        </AppLayout>
    );
}
