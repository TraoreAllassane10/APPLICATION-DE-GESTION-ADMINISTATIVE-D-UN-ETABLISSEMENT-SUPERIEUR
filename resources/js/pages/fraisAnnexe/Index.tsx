import FraisAnnexeController from '@/actions/App/Modules/FraisAnnexe/Controllers/FraisAnnexeController';
import FraisAnnexeDeleteDialog from '@/features/fraisAnnexe/components/home/FraisAnnexeDeleteDialog';
import FraisAnnexeEditSheet from '@/features/fraisAnnexe/components/home/FraisAnnexeEditSheet';
import FraisAnnexeHeader from '@/features/fraisAnnexe/components/home/FraisAnnexeHeader';
import FraisAnnexeTable from '@/features/fraisAnnexe/components/home/FraisAnnexeTable';
import {
    FraisAnnexe,
    FraisAnnexeIndexProps,
} from '@/features/fraisAnnexe/types/fraisAnnexe.types';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Frais annexes',
        href: FraisAnnexeController.index().url,
    },
];

const Index = () => {
    const { frais, annees, anneeTravailId } =
        usePage<FraisAnnexeIndexProps>().props;

    const [fraisAModifier, setFraisAModifier] = useState<FraisAnnexe | null>(
        null,
    );
    const [fraisASupprimer, setFraisASupprimer] = useState<FraisAnnexe | null>(
        null,
    );

    const anneesDejaConfigurees = frais.map(
        (ligne) => ligne.annee_universitaire_id,
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Frais annexes" />

            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <FraisAnnexeHeader
                    annees={annees}
                    anneesDejaConfigurees={anneesDejaConfigurees}
                    anneeTravailId={anneeTravailId}
                />

                <FraisAnnexeTable
                    frais={frais}
                    anneeTravailId={anneeTravailId}
                    onModifier={setFraisAModifier}
                    onSupprimer={setFraisASupprimer}
                />

                <FraisAnnexeEditSheet
                    frais={fraisAModifier}
                    annees={annees}
                    anneesDejaConfigurees={anneesDejaConfigurees}
                    onFermer={() => setFraisAModifier(null)}
                />

                <FraisAnnexeDeleteDialog
                    frais={fraisASupprimer}
                    onFermer={() => setFraisASupprimer(null)}
                />
            </div>
        </AppLayout>
    );
};

export default Index;
