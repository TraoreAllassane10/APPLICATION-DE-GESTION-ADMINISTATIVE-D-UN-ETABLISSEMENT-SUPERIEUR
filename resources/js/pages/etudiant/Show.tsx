import AcademiqueSection from '@/features/etudiant/components/show/AcademiqueSection';
import ContactSection from '@/features/etudiant/components/show/ContactSection';
import EtudiantShowHeader from '@/features/etudiant/components/show/EtudiantShowHeader';
import EtudiantShowTabs from '@/features/etudiant/components/show/EtudiantShowTabs';
import InscriptionSection from '@/features/etudiant/components/show/InscriptionSection';
import ProfilSection from '@/features/etudiant/components/show/ProfilSection';
import ResponsableSection from '@/features/etudiant/components/show/ResponsableSection';
import { TABS } from '@/features/etudiant/constants';
import { Etudiant, Tab } from '@/features/etudiant/types/etudiant.types';
import AppLayout from '@/layouts/app-layout';
import { dashboard, etudiants as etudiantsIndex } from '@/routes';
import { show } from '@/routes/etudiants';
import { BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';

export default function Show() {
    const { etudiant, estInscritAnneeActive } = usePage<{
        etudiant: Etudiant;
        estInscritAnneeActive: boolean;
    }>().props;
    const [activeTab, setActiveTab] = useState<Tab>('profil');

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Tableau de bord', href: dashboard().url },
        { title: 'Étudiants', href: etudiantsIndex().url },
        { title: 'Dossier', href: show(etudiant.ip).url },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${etudiant.prenom} ${etudiant.nom}`} />

            <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <Link
                    href={etudiantsIndex()}
                    className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-chart-3 dark:hover:text-foreground"
                >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Retour aux étudiants
                </Link>

                <EtudiantShowHeader etudiant={etudiant} />

                <div className="flex flex-col gap-6">
                    <EtudiantShowTabs
                        Tabs={TABS}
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
                        {activeTab === 'profil' && (
                            <ProfilSection etudiant={etudiant} />
                        )}
                        {activeTab === 'academique' && (
                            <AcademiqueSection etudiant={etudiant} />
                        )}
                        {activeTab === 'contact' && (
                            <ContactSection etudiant={etudiant} />
                        )}
                        {activeTab === 'responsable' && (
                            <ResponsableSection etudiant={etudiant} />
                        )}
                        {activeTab === 'inscriptions' && (
                            <InscriptionSection
                                inscriptions={etudiant.inscriptions ?? []}
                                etudiantIp={etudiant.ip}
                                estInscritAnneeActive={estInscritAnneeActive}
                            />
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
