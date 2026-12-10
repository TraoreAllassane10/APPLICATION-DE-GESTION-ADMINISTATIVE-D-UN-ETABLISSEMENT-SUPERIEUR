import { EtudiantForm } from '@/features/etudiant/components/EtudiantForm';
import useEtudiant from '@/features/etudiant/hooks/useEtudiant';
import { EtudiantFormData } from '@/features/etudiant/types/etudiant.types';
import AppLayout from '@/layouts/app-layout';
import { dashboard, etudiants as etudiantsIndex } from '@/routes';
import { create } from '@/routes/etudiants';
import { BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Tableau de bord', href: dashboard().url },
    { title: 'Étudiants', href: etudiantsIndex().url },
    { title: 'Nouvel étudiant', href: create().url },
];

export default function Create() {
    const { createEtudiant } = useEtudiant();

    // Création d'un étudiant
    const handleSubmit = async (data: EtudiantFormData) => {
        await createEtudiant(data);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nouvel étudiant" />

            <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col gap-2">
                    <Link
                        href={etudiantsIndex()}
                        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-chart-3 dark:hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Retour aux étudiants
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                            Nouvel étudiant
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Remplissez les informations pour enregistrer un
                            nouvel étudiant.
                        </p>
                    </div>
                </div>

                <EtudiantForm
                    onSubmit={handleSubmit}
                    onCancel={() => router.visit(etudiantsIndex())}
                    isLoading
                />
            </div>
        </AppLayout>
    );
}
