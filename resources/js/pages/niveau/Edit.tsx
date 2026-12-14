import { Card } from '@/components/ui/card';
import NiveauEditForm from '@/features/niveau/components/NiveauEditForm';
import AppLayout from '@/layouts/app-layout';
import { niveau as niveauIndex } from '@/routes';
import { BreadcrumbItem, FiliereData } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Niveau', href: niveauIndex().url },
    { title: 'Modification', href: '#' },
];

interface EditProps {
    niveau: { id: number; nom: string; filiere_id: number };
    filieres: { data: FiliereData[] };
}

const Edit = ({ niveau, filieres }: EditProps) => {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Modifier un niveau" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <Card
                    role="region"
                    aria-labelledby="titre-modification-niveau"
                    className="gap-6 rounded-lg p-6 shadow-sm"
                >
                    <div>
                        <h1
                            id="titre-modification-niveau"
                            className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground"
                        >
                            Modification d'un niveau
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Modifiez le libellé du niveau et sa filière de
                            rattachement.
                        </p>
                    </div>
                    <NiveauEditForm niveau={niveau} filieres={filieres.data} />
                </Card>
            </div>
        </AppLayout>
    );
};

export default Edit;
