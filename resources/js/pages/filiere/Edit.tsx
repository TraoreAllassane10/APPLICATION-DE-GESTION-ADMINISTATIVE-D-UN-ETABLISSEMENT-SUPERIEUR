import { Card } from '@/components/ui/card';
import FiliereEditForm from '@/features/filiere/components/FiliereEditForm';
import { Filiere } from '@/features/filiere/types/filiere.types';
import AppLayout from '@/layouts/app-layout';
import { filiere as filiereIndex } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Filières', href: filiereIndex().url },
    { title: 'Modification', href: '#' },
];

interface EditProps {
    filiere: Filiere;
}

const Edit = ({ filiere }: EditProps) => {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Modifier une filière" />
            <div className="p-4">
                <Card className="p-4">
                    <h1 className="mb-6 text-xl font-semibold">
                        Modification d'une filière
                    </h1>
                    <FiliereEditForm filiere={filiere} />
                </Card>
            </div>
        </AppLayout>
    );
};

export default Edit;
