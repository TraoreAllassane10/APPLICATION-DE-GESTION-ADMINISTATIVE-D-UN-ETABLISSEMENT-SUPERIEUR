import ModalConfirmationSuppression from '@/components/modals/ModalConfirmationSuppression';
import EtudiantFiltresSection, {
    CleFiltre,
    FiltresEtudiant,
} from '@/features/etudiant/components/acceuil/EtudiantFiltresSection';
import EtudiantHeaderSection from '@/features/etudiant/components/acceuil/EtudiantHeaderSection';
import EtudiantTableauSection from '@/features/etudiant/components/acceuil/EtudiantTableauSection';
import EtudiantStats from '@/features/etudiant/components/EtudiantStats';
import useEtudiant from '@/features/etudiant/hooks/useEtudiant';
import {
    EtudiantData,
    StatsEtudiant,
} from '@/features/etudiant/types/etudiant.types';
import AppLayout from '@/layouts/app-layout';
import { dashboard, etudiants as etudiantsIndex } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Tableau de bord', href: dashboard().url },
    { title: 'Étudiants', href: etudiantsIndex().url },
];

interface EtudiantProps {
    stats: StatsEtudiant;
    etudiants: EtudiantData;
    filters: FiltresEtudiant;
    [key: string]: unknown;
}

export default function Index() {
    const { etudiants, stats, filters } = usePage<EtudiantProps>().props;

    const [search, setSearch] = useState(filters.search ?? '');
    const [filtreStatut, setFiltreStatut] = useState(filters.statut ?? 'all');
    const [filtreGenre, setFiltreGenre] = useState(filters.genre ?? 'all');
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const { deleteEtudiant, rechercheEtFiltrage } = useEtudiant();

    // Filtres réellement appliqués à la liste affichée
    const hasFilters = Boolean(
        filters.search ||
            (filters.statut && filters.statut !== 'all') ||
            (filters.genre && filters.genre !== 'all'),
    );

    const reset = () => {
        setSearch('');
        setFiltreStatut('all');
        setFiltreGenre('all');
        router.visit(etudiantsIndex());
    };

    const handleDelete = async () => {
        if (selectedId) {
            await deleteEtudiant(selectedId);
            setSelectedId(null);
        }
    };

    // Synchronisation des champs avec les filtres renvoyés par le serveur
    // (ajustement pendant le rendu, sans useEffect)
    const cleFiltres = `${filters.search ?? ''}|${filters.statut ?? ''}|${filters.genre ?? ''}`;
    const [cleSynchronisee, setCleSynchronisee] = useState(cleFiltres);
    if (cleFiltres !== cleSynchronisee) {
        setCleSynchronisee(cleFiltres);
        setSearch(filters.search ?? '');
        setFiltreStatut(filters.statut ?? 'all');
        setFiltreGenre(filters.genre ?? 'all');
    }

    const handleSearch = () => {
        rechercheEtFiltrage(search, filtreStatut, filtreGenre);
    };

    // Retire un seul filtre et relance la recherche avec les autres
    const retirerFiltre = (cle: CleFiltre) => {
        rechercheEtFiltrage(
            cle === 'search' ? '' : (filters.search ?? ''),
            cle === 'statut' ? 'all' : (filters.statut ?? 'all'),
            cle === 'genre' ? 'all' : (filters.genre ?? 'all'),
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Étudiants" />

            <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <EtudiantHeaderSection />

                <EtudiantStats stats={stats} />

                <EtudiantFiltresSection
                    search={search}
                    onChangeSearch={setSearch}
                    filtreGenre={filtreGenre}
                    onChangeFiltreGenre={setFiltreGenre}
                    filtreStatut={filtreStatut}
                    onChangeFiltreStatut={setFiltreStatut}
                    onSearch={handleSearch}
                    reset={reset}
                    filtresAppliques={filters}
                    onRetirerFiltre={retirerFiltre}
                />

                <EtudiantTableauSection
                    etudiants={etudiants}
                    hasFilters={hasFilters}
                    onRest={reset}
                    onChangeSelectedId={setSelectedId}
                />

                <ModalConfirmationSuppression
                    title="Supprimer cet étudiant ?"
                    content="Cette action est irréversible. La suppression de cet étudiant peut entraîner
                    la perte de toutes ses données. Toutefois, la suppression peut échouer si l'étudiant a fait l'objet d'au moins une inscription."
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    handleDelete={handleDelete}
                />
            </div>
        </AppLayout>
    );
}
