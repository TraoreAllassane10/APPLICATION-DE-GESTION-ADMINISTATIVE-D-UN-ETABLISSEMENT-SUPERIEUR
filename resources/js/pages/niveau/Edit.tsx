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
            <div className="p-4">
                <Card className="p-4">
                    <h1 className="mb-6 text-xl font-semibold">
                        Modification d'un niveau
                    </h1>
                    <NiveauEditForm niveau={niveau} filieres={filieres.data} />
                </Card>
            </div>
        </AppLayout>
    );
};

export default Edit;
