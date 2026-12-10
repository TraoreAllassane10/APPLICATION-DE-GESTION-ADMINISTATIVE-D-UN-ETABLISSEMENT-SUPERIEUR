import InscriptionShowHeader from '@/features/inscription/components/show/InscriptionShowHeader';
import InscriptionShowTabs from '@/features/inscription/components/show/InscriptionShowTabs';
import TabFinancier from '@/features/inscription/components/show/TabFinancier';
import TabGeneral from '@/features/inscription/components/show/TabGeneral';
import TabResultats from '@/features/inscription/components/show/TabResultats';
import { TABS } from '@/features/inscription/constants';
import {
    Inscription,
    Tab,
} from '@/features/inscription/types/inscription.types';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { index as inscriptionsIndex, show } from '@/routes/inscriptions';
import { Auth, BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Show() {
    const { inscription, auth } = usePage<{
        inscription: Inscription;
        auth: Auth;
    }>().props;

    const [activeTab, setActiveTab] = useState<Tab>('general');

    // La situation financière est réservée à l'Administrateur et au Comptable
    const voitFinances = !!auth.user?.roles?.some((role) =>
        ['Administrateur', 'Comptable'].includes(role.name),
    );
    // Le dossier étudiant est réservé à l'Administrateur et à la Secrétaire
    const voitDossierEtudiant = !!auth.user?.roles?.some((role) =>
        ['Administrateur', 'Secrétaire de scolarité'].includes(role.name),
    );
    const onglets = TABS.filter(
        (tab) => tab.id !== 'financier' || voitFinances,
    );

    const nomComplet =
        `${inscription.etudiant?.nom ?? ''} ${inscription.etudiant?.prenom ?? ''}`.trim();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Tableau de bord', href: dashboard().url },
        { title: 'Inscriptions', href: inscriptionsIndex().url },
        {
            title: nomComplet || "Dossier d'inscription",
            href: show(inscription.id).url,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Inscription — ${nomComplet}`} />

            <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <InscriptionShowHeader
                    inscription={inscription}
                    voitFinances={voitFinances}
                />

                <div className="flex flex-col gap-6">
                    <InscriptionShowTabs
                        Tabs={onglets}
                        activeTab={activeTab}
                        onActiveTab={setActiveTab}
                    />

                    <div
                        role="tabpanel"
                        id={`panel-${activeTab}`}
                        aria-labelledby={`tab-${activeTab}`}
                        tabIndex={0}
                        className="focus-visible:outline-none"
                    >
                        {activeTab === 'general' && (
                            <TabGeneral
                                ins={inscription}
                                voitFinances={voitFinances}
                                voitDossierEtudiant={voitDossierEtudiant}
                            />
                        )}
                        {activeTab === 'financier' && voitFinances && (
                            <TabFinancier ins={inscription} />
                        )}
                        {activeTab === 'resultats' && (
                            <TabResultats ins={inscription} />
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
