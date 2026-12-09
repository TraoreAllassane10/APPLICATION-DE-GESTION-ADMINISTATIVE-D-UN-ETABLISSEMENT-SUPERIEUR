import AnneeDeleteDialog from '@/features/annee/components/home/AnneeDeleteDialog';
import AnneeHeader from '@/features/annee/components/home/AnneeHeader';
import AnneeTable from '@/features/annee/components/home/AnneeTable';
import {
    AnneeAvecInscrits,
    AnneeIndexProps,
} from '@/features/annee/types/annee.types';
import AppLayout from '@/layouts/app-layout';
import ConfigurationLayout from '@/layouts/configurations/ConfigurationLayout';
import { annee as anneeRoute } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Années',
        href: anneeRoute().url,
    },
];

const Index = () => {
    const { annees } = usePage<AnneeIndexProps>().props;

    const [anneeASupprimer, setAnneeASupprimer] =
        useState<AnneeAvecInscrits | null>(null);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Années académiques" />

            <ConfigurationLayout>
                <div>
                    <AnneeHeader />

                    <AnneeTable
                        annees={annees.data}
                        onSupprimer={setAnneeASupprimer}
                    />

                    <AnneeDeleteDialog
                        annee={anneeASupprimer}
                        onFermer={() => setAnneeASupprimer(null)}
                    />
                </div>
            </ConfigurationLayout>
        </AppLayout>
    );
};

export default Index;
