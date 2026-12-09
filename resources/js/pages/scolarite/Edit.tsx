import { Card } from '@/components/ui/card';
import ScolariteEditForm from '@/features/scolarite/components/ScolariteEditForm';
import AppLayout from '@/layouts/app-layout';
import { scolarite as scolariteIndex } from '@/routes';
import { BreadcrumbItem, Scolarite } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Scolarité', href: scolariteIndex().url },
    { title: 'Modification', href: '#' },
];

interface EditProps {
    scolarite: Scolarite;
}

const Edit = ({ scolarite }: EditProps) => {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Modifier une scolarité" />
            <div className="p-4">
                <Card className="p-4">
                    <h1 className="mb-6 text-xl font-semibold">
                        Modification d'une scolarité
                    </h1>
                    <ScolariteEditForm scolarite={scolarite} />
                </Card>
            </div>
        </AppLayout>
    );
};

export default Edit;
