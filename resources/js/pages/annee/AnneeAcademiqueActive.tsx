import ChangerAnneeActiveForm from '@/features/annee/components/ChangerAnneeActiveForm';
import { AnneeActiveProps } from '@/features/annee/types/annee.types';
import AppLayout from '@/layouts/app-layout';
import ConfigurationLayout from '@/layouts/configurations/ConfigurationLayout';
import { Head, usePage } from '@inertiajs/react';

const AnneeAcademiqueActive = () => {
    const { anneeActive, annees } = usePage<AnneeActiveProps>().props;

    return (
        <AppLayout>
            <Head title="Année académique active" />

            <ConfigurationLayout>
                <h1 className="text-2xl font-bold">Année académique active</h1>
                <div className="rounded-md bg-green-100 p-5 text-black">
                    Année académique active :{' '}
                    <span className="font-bold text-green-500">
                        {anneeActive?.libelle ?? 'Aucune'}
                    </span>
                </div>

                <ChangerAnneeActiveForm annees={annees} />
            </ConfigurationLayout>
        </AppLayout>
    );
};

export default AnneeAcademiqueActive;
