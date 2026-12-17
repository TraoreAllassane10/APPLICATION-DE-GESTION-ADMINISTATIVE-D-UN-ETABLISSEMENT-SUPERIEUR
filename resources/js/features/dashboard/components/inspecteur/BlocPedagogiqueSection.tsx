import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { dashboard, periodes as periodesRoute } from '@/routes';
import { Link, router } from '@inertiajs/react';
import {
    CalendarRange,
    ClipboardList,
    FileCheck,
    PenLine,
    TrendingUp,
} from 'lucide-react';
import { BlocPedagogique } from '../../types/dashboard.types';
import {
    DescriptionPeriode,
    SelecteurPeriode,
} from '../PeriodeDashboardEntete';
import StatCardDashboard from '../StatCardDashboard';
import AlertesPedagogiquesCard from './AlertesPedagogiquesCard';
import AvancementClassesCard from './AvancementClassesCard';
import DernieresEvaluationsCard from './DernieresEvaluationsCard';
import RepartitionMentionsCard from './RepartitionMentionsCard';

interface BlocPedagogiqueSectionProps {
    pedagogie: BlocPedagogique;
}

// Teintes des carrés d'icône (mêmes couleurs que les autres indicateurs)
const ICONE_PRIMAIRE = 'bg-primary/10 text-primary';
const ICONE_INFO =
    'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400';
const ICONE_ACCENT =
    'bg-amber-100 text-amber-900 dark:bg-amber-950/40 dark:text-amber-300';
const ICONE_SUCCES =
    'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400';

const formatMoyenne = (moyenne: number) =>
    new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(
        moyenne,
    );

const changerPeriode = (id: number) => {
    router.get(
        dashboard().url,
        { periode: id },
        {
            only: ['pedagogie'],
            preserveState: true,
            preserveScroll: true,
            replace: true,
        },
    );
};

const BlocPedagogiqueSection = ({ pedagogie }: BlocPedagogiqueSectionProps) => {
    const {
        periodes,
        periode,
        indicateurs,
        alertes,
        classes,
        mentions,
        dernieresEvaluations,
    } = pedagogie;

    return (
        <section
            aria-labelledby="titre-suivi-pedagogique"
            className="space-y-6"
        >
            {/* Titre, période affichée et choix de la période */}
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h2
                        id="titre-suivi-pedagogique"
                        className="text-xl font-semibold text-foreground"
                    >
                        Suivi pédagogique
                    </h2>
                    {periode && <DescriptionPeriode periode={periode} />}
                </div>

                <SelecteurPeriode
                    periodes={periodes}
                    periodeId={periode?.id ?? null}
                    onChange={changerPeriode}
                />
            </div>

            {!periode || !indicateurs ? (
                // Aucune période : rien à mesurer, on invite à les définir
                <Card className="items-center gap-3 p-10 text-center shadow-sm">
                    <CalendarRange
                        className="size-10 text-muted-foreground opacity-40"
                        aria-hidden="true"
                    />
                    <p className="text-sm text-muted-foreground">
                        Aucune période n’est définie pour cette année : les
                        indicateurs pédagogiques s’afficheront dès qu’un
                        semestre sera créé.
                    </p>
                    <Button asChild variant="outline">
                        <Link href={periodesRoute()}>Définir les périodes</Link>
                    </Button>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCardDashboard
                        label="Évaluations"
                        value={indicateurs.evaluations.total}
                        sub={
                            indicateurs.evaluations.sansNote > 0
                                ? `${indicateurs.evaluations.sansNote} sans aucune note`
                                : 'Toutes ont des notes'
                        }
                        icon={ClipboardList}
                        iconClassName={ICONE_PRIMAIRE}
                    />
                    <StatCardDashboard
                        label="Saisie des notes"
                        value={
                            indicateurs.saisie.taux === null
                                ? '—'
                                : `${indicateurs.saisie.taux} %`
                        }
                        sub={
                            indicateurs.saisie.attendues > 0
                                ? `${indicateurs.saisie.saisies} / ${indicateurs.saisie.attendues} notes saisies`
                                : 'Aucune note attendue'
                        }
                        icon={PenLine}
                        iconClassName={ICONE_INFO}
                    />
                    <StatCardDashboard
                        label="Moyenne générale"
                        value={
                            indicateurs.resultats.moyenneGenerale === null
                                ? 'En attente'
                                : formatMoyenne(
                                      indicateurs.resultats.moyenneGenerale,
                                  )
                        }
                        sub={
                            indicateurs.resultats.tauxReussite === null
                                ? 'Aucun bulletin généré'
                                : `${indicateurs.resultats.tauxReussite} % d’admis (≥ 10)`
                        }
                        icon={TrendingUp}
                        iconClassName={ICONE_SUCCES}
                    />
                    <StatCardDashboard
                        label="Bulletins publiés"
                        value={`${indicateurs.bulletins.publies} / ${indicateurs.bulletins.attendus}`}
                        sub="Étudiants inscrits sur l’année"
                        icon={FileCheck}
                        iconClassName={ICONE_ACCENT}
                    />
                </div>
            )}

            {!periode ? (
                <AlertesPedagogiquesCard alertes={alertes} periodeId={null} />
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <AlertesPedagogiquesCard
                            alertes={alertes}
                            periodeId={periode.id}
                        />
                        <RepartitionMentionsCard mentions={mentions} />
                    </div>

                    <AvancementClassesCard classes={classes} />

                    <DernieresEvaluationsCard
                        dernieresEvaluations={dernieresEvaluations}
                    />
                </>
            )}
        </section>
    );
};

export default BlocPedagogiqueSection;
