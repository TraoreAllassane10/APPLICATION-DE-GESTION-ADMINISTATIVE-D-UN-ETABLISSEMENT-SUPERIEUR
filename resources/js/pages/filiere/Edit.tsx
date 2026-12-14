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
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <Card
                    role="region"
                    aria-labelledby="titre-modification-filiere"
                    className="gap-6 rounded-lg p-6 shadow-sm"
                >
                    <div>
                        <h1
                            id="titre-modification-filiere"
                            className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground"
                        >
                            Modification d'une filière
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Mettez à jour l'intitulé officiel de la filière
                            sélectionnée.
                        </p>
                    </div>
                    <FiliereEditForm filiere={filiere} />
                </Card>
            </div>
        </AppLayout>
    );
};

export default Edit;
