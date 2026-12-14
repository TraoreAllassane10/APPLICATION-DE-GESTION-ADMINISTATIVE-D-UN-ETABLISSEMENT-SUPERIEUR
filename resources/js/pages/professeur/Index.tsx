import ProfesseurController from '@/actions/App/Modules/Professeur/Controllers/ProfesseurController';
import { Button } from '@/components/ui/button';
import FiltreProfesseur from '@/features/professeur/components/Filtre-professeur';
import ProfesseurDeleteDialog from '@/features/professeur/components/ProfesseurDeleteDialog';
import TableProfesseur from '@/features/professeur/components/TableProfesseur';
import { Professeur } from '@/features/professeur/types/professeur.types';
import AppLayout from '@/layouts/app-layout';
import { professeur as professeurIndex } from '@/routes';
import { BreadcrumbItem, Meta } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { PlusCircle, Sheet } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Professeurs', href: professeurIndex().url },
];

export interface ProfesseurProps {
    professeurs: {
        data: Professeur[];
        meta: Meta;
    };
    filtre: string;
    [key: string]: unknown;
}

const Index = () => {
    const { professeurs, filtre } = usePage<ProfesseurProps>().props;
    const [aSupprimer, setASupprimer] = useState<Professeur | null>(null);
    const [search, setSearch] = useState<string>(filtre ?? '');

    const handleSearch = () => {
        router.get(
            professeurIndex().url,
            { search },
            { preserveState: true, replace: true },
        );
    };

    const handleReset = () => {
        setSearch('');
        router.get(professeurIndex().url, {}, { replace: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Enseignants" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                {/* Entête */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                            Gestion des enseignants
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Visualiser et gérer tous les enseignants
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button variant="outline" className="gap-2" asChild>
                            {/* Téléchargement de fichier : lien classique, pas de visite Inertia */}
                            <a href={ProfesseurController.export().url}>
                                <Sheet
                                    className="size-4 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                Exporter vers Excel
                            </a>
                        </Button>

                        <Button className="gap-2" asChild>
                            <Link href={ProfesseurController.create()}>
                                <PlusCircle
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Ajouter un enseignant
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Recherche d'enseignant */}
                <FiltreProfesseur
                    search={search}
                    onChangeSearch={setSearch}
                    onSearch={handleSearch}
                    hasFilters={search}
                    totalProfesseur={
                        professeurs.meta.total ?? professeurs.data.length
                    }
                    onReset={handleReset}
                />

                {/* Table d'affichage des enseignants */}
                <TableProfesseur
                    professeurs={professeurs}
                    onSupprimer={setASupprimer}
                />
            </div>

            <ProfesseurDeleteDialog
                professeur={aSupprimer}
                onFermer={() => setASupprimer(null)}
            />
        </AppLayout>
    );
};

export default Index;
