import ProfesseurController from '@/actions/App/Modules/Professeur/Controllers/ProfesseurController';
import { Button } from '@/components/ui/button';
import FiltreProfesseur from '@/features/professeur/components/Filtre-professeur';
import ProfesseurDeleteDialog from '@/features/professeur/components/ProfesseurDeleteDialog';
import TableProfesseur from '@/features/professeur/components/TableProfesseur';
import { Professeur } from '@/features/professeur/types/professeur.types';
import AppLayout from '@/layouts/app-layout';
import { professeur as professeurIndex } from '@/routes';
import { BreadcrumbItem, Meta } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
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
            <div className="space-y-5 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Gestion des enseignants
                        </h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            Visualiser et gérer tous les enseignants
                        </p>
                    </div>

                    <div className="flex place-items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            asChild
                        >
                            {/* Téléchargement de fichier : lien classique, pas de visite Inertia */}
                            <a href={ProfesseurController.export().url}>
                                <Sheet className="h-3.5 w-3.5" /> Exporter vers
                                Excel
                            </a>
                        </Button>

                        <Button
                            className="gap-2 transition duration-300 hover:bg-red-700"
                            asChild
                        >
                            <Link href={ProfesseurController.create()}>
                                <PlusCircle className="h-4 w-4" />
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
                    totalProfesseur={professeurs.data.length}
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
