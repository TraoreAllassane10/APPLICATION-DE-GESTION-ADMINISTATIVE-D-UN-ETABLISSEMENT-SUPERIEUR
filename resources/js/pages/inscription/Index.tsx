import ModalConfirmationSuppression from '@/components/modals/ModalConfirmationSuppression';
import InscriptionFiltres from '@/features/inscription/components/home/InscriptionFiltres';
import InscriptionHeader from '@/features/inscription/components/home/InscriptionHeader';
import InscriptionTable, {
    InscriptionsPaginees,
    resteAPayer,
} from '@/features/inscription/components/home/InscriptionTable';
import useInscription from '@/features/inscription/hooks/useInscription';
import { Inscription } from '@/features/inscription/types/inscription.types';
import ModalPaiement from '@/features/paiement/components/ModalPaiement';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { index as inscriptionsIndex } from '@/routes/inscriptions';
import { Auth, BreadcrumbItem, DataNiveau } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Tableau de bord', href: dashboard().url },
    { title: 'Inscriptions', href: inscriptionsIndex().url },
];

interface InscriptionProps {
    niveaux: DataNiveau[];
    inscriptions: InscriptionsPaginees;
    stats: {
        total_inscription: number;
        total_inscription_annee: number;
    };
    filters: {
        search?: string;
        statut?: string;
        niveau?: string;
    };
    auth: Auth;
    [key: string]: unknown;
}

export default function Index() {
    const { niveaux, inscriptions, stats, filters, auth } =
        usePage<InscriptionProps>().props;

    const roles = auth.user?.roles ?? [];
    const voitFinances = roles.some(
        (role) => role.name === 'Administrateur' || role.name === 'Comptable',
    );

    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [inscriptionPaiement, setInscriptionPaiement] =
        useState<Inscription | null>(null);

    const [search, setSearch] = useState(filters.search ?? '');
    const [filtreNiveau, setFiltreNiveau] = useState(filters.niveau ?? 'all');
    const [filtreStatut, setFiltreStatut] = useState(filters.statut ?? 'all');

    const hasFilters =
        search !== '' || filtreNiveau !== 'all' || filtreStatut !== 'all';

    const { deleteEtudiant } = useInscription();

    // Envoie la recherche et les filtres au serveur (retour en page 1)
    const appliquer = (params: {
        search: string;
        niveau: string;
        statut: string;
    }) => {
        const query: Record<string, string> = {};
        if (params.search.trim()) query.search = params.search.trim();
        if (params.niveau !== 'all') query.niveau = params.niveau;
        if (params.statut !== 'all') query.statut = params.statut;

        router.get(inscriptionsIndex().url, query, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSearch = () =>
        appliquer({ search, niveau: filtreNiveau, statut: filtreStatut });

    const handleNiveau = (niveau: string) => {
        setFiltreNiveau(niveau);
        appliquer({ search, niveau, statut: filtreStatut });
    };

    const handleStatut = (statut: string) => {
        setFiltreStatut(statut);
        appliquer({ search, niveau: filtreNiveau, statut });
    };

    const reset = () => {
        setSearch('');
        setFiltreNiveau('all');
        setFiltreStatut('all');
        appliquer({ search: '', niveau: 'all', statut: 'all' });
    };

    const handleDelete = async () => {
        if (selectedId) {
            await deleteEtudiant(selectedId);
            setSelectedId(null);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Inscriptions" />

            <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <InscriptionHeader
                    total_inscription_annee={stats.total_inscription_annee}
                />

                <InscriptionFiltres
                    search={search}
                    onChangeSearch={setSearch}
                    filtreNiveau={filtreNiveau}
                    onChangeFiltreNiveau={handleNiveau}
                    filtreStatut={filtreStatut}
                    onChangeFiltreStatut={handleStatut}
                    hasFilters={hasFilters}
                    niveaux={niveaux}
                    onSearch={handleSearch}
                    onReset={reset}
                    total_inscription={inscriptions.total}
                />

                <InscriptionTable
                    voitFinances={voitFinances}
                    hasFilters={hasFilters}
                    inscriptions={inscriptions}
                    onChangeSelectedId={setSelectedId}
                    onReset={reset}
                    onPaiement={setInscriptionPaiement}
                />

                <ModalConfirmationSuppression
                    title="Supprimer cette inscription ?"
                    content="Cette action est irréversible. La suppression de
                                cette inscription peut entraîner une perte de
                                données liées (paiements, historique, etc)."
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    handleDelete={handleDelete}
                />

                {inscriptionPaiement && (
                    <ModalPaiement
                        open
                        onClose={() => setInscriptionPaiement(null)}
                        resteAPayer={resteAPayer(inscriptionPaiement)}
                        inscriptionId={inscriptionPaiement.id}
                    />
                )}
            </div>
        </AppLayout>
    );
}
