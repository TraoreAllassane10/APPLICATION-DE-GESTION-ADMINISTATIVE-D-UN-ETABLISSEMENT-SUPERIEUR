import ProfesseurEvaluationController from '@/actions/App/Modules/Evaluation/Controllers/ProfesseurEvaluationController';
import { Enseignement } from '@/features/enseignement/types/enseignement.types';
import EvaluationForm from '@/features/evaluations/components/forms/add/evaluation-form';
import AppLayout from '@/layouts/app-layout';
import { evaluations } from '@/routes/professeur';
import { BreadcrumbItem, Periode } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Tableau de bord', href: '/professeur/dashboard' },
    { title: 'Evaluations', href: '/professeur/evaluations' },
    { title: "Création d'évaluation", href: '/professeur/evaluations/create' },
];

interface CreateEvaluationProps {
    enseignements: Enseignement[];
    periodes: Periode[];
    type_evaluations: string[];
    valeursInitiales?: { enseignement: number | null; periode: number | null };
    [key: string]: unknown;
}

export default function Create() {
    const { enseignements, periodes, type_evaluations, valeursInitiales } =
        usePage<CreateEvaluationProps>().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Création d'une evaluation" />

            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                {/* En-tête */}
                <div className="flex flex-col gap-3">
                    <Link
                        href={evaluations().url}
                        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" aria-hidden />
                        Retour aux évaluations
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                            Nouvelle évaluation
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Créez une évaluation et définissez ses paramètres.
                        </p>
                    </div>
                </div>

                <EvaluationForm
                    enseignements={enseignements}
                    periodes={periodes}
                    type_evaluations={type_evaluations}
                    valeursInitiales={valeursInitiales}
                    retourUrl={evaluations().url}
                    formulaire={ProfesseurEvaluationController.store.form()}
                />
            </div>
        </AppLayout>
    );
}
