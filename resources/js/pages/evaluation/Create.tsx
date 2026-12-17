import EvaluationController from '@/actions/App/Modules/Evaluation/Controllers/EvaluationController';
import { Enseignement } from '@/features/enseignement/types/enseignement.types';
import EvaluationForm from '@/features/evaluations/components/forms/add/evaluation-form';
import AppLayout from '@/layouts/app-layout';
import { evaluations } from '@/routes';
import { BreadcrumbItem, Periode } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Tableau de bord', href: '/dashboard' },
    { title: 'Evaluations', href: '/evaluations' },
    { title: "Création d'évaluation", href: '/evaluations/create' },
];

interface CreateEvaluationProps {
    enseignements: Enseignement[];
    periodes: Periode[];
    type_evaluations: string[];
    /** Présélection reçue dans l'URL (?enseignement=&periode=), ex. depuis le tableau de bord */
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
                    retourUrl={evaluations().url}
                    formulaire={EvaluationController.store.form()}
                    valeursInitiales={valeursInitiales}
                />
            </div>
        </AppLayout>
    );
}
