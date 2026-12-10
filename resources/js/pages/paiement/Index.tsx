import PaiementFiltres from '@/features/paiement/components/PaiementFiltres';
import PaiementTable from '@/features/paiement/components/PaiementTable';
import StatsCardsPaiements from '@/features/paiement/components/StatsCardsPaiements';
import { paiementData } from '@/features/paiement/types/paiement.types';
import AppLayout from '@/layouts/app-layout';
import { dashboard, paiements as paiementsIndex } from '@/routes';
import { exportPaiements } from '@/routes/paiements';
import { Annee, BreadcrumbItem } from '@/types';
import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Tableau de bord', href: dashboard().url },
    { title: 'Paiements', href: paiementsIndex().url },
];

const PERIODES = ['Hebdomadaire', 'Mensuel'];

interface ActionProps {
    paiements: paiementData;
    anneeActive: Annee;
    total_recette_inscriptions: number;
    total_encaisse: number;
    total_reste: number;
    [key: string]: unknown;
}

// Période lue depuis l'URL pour rester cohérente après un rechargement
const periodeDepuisUrl = (url: string) => {
    const periode = new URLSearchParams(url.split('?')[1] ?? '').get('periode');
    return periode && PERIODES.includes(periode) ? periode : 'all';
};

const Index = () => {
    const { props, url } = usePage<ActionProps>();
    const {
        total_recette_inscriptions,
        total_encaisse,
        total_reste,
        paiements,
        anneeActive,
    } = props;

    const [filtrePeriode, setFiltrePeriode] = useState(() =>
        periodeDepuisUrl(url),
    );
    const hasFilters = filtrePeriode !== 'all';

    const appliquerPeriode = (periode: string) => {
        setFiltrePeriode(periode);
        router.get(paiementsIndex().url, periode === 'all' ? {} : { periode }, {
            preserveState: true,
            replace: true,
        });
    };

    const reset = () => appliquerPeriode('all');

    const handleExport = () => {
        window.location.href = exportPaiements.url({
            query: { periode: filtrePeriode },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-chart-3 sm:text-3xl dark:text-foreground">
                        Gestion des paiements
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Consultez l'ensemble des paiements de scolarité
                        effectués ({anneeActive?.libelle}).
                    </p>
                </div>

                <StatsCardsPaiements
                    total_recette_inscriptions={total_recette_inscriptions}
                    total_encaisse={total_encaisse}
                    total_reste={total_reste}
                />

                <PaiementFiltres
                    filtrePeriode={filtrePeriode}
                    onChangeFiltrePeriode={appliquerPeriode}
                    hasFilters={hasFilters}
                    onReset={reset}
                    onExport={handleExport}
                />

                <PaiementTable
                    paiements={paiements}
                    hasFilters={hasFilters}
                    onRest={reset}
                />
            </div>
        </AppLayout>
    );
};

export default Index;
