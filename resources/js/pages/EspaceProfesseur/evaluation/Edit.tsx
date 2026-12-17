import ProfesseurEvaluationController from '@/actions/App/Modules/Evaluation/Controllers/ProfesseurEvaluationController';
import { Button } from '@/components/ui/button';
import EvaluationEditContexteSection from '@/features/evaluations/components/forms/edit/evaluation-edit-contexte-section';
import EvaluationEditForm from '@/features/evaluations/components/forms/edit/evaluation-edit-form';
import { Evaluation } from '@/features/evaluations/types/evaluation.types';
import AppLayout from '@/layouts/app-layout';
import { evaluations } from '@/routes/professeur';
import notes from '@/routes/professeur/notes';
import { BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Pencil } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Tableau de bord', href: '/professeur/dashboard' },
    { title: 'Evaluations', href: '/professeur/evaluations' },
    {
        title: "Modification d'évaluation",
        href: '/professeur/evaluations/edit',
    },
];

interface EditEvaluationProps {
    evaluation: Evaluation;
    type_evaluations: string[];
    [key: string]: unknown;
}

function Edit() {
    const { evaluation, type_evaluations } =
        usePage<EditEvaluationProps>().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Modification d'une évaluation" />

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
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                                Modification d'une évaluation
                            </h1>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Modifiez les paramètres et le barème de
                                l'évaluation sélectionnée.
                            </p>
                        </div>
                        <Button variant="outline" asChild>
                            <Link href={notes.create(evaluation.id).url}>
                                <Pencil
                                    className="size-4 text-chart-3 dark:text-foreground"
                                    aria-hidden
                                />
                                Saisir les notes
                            </Link>
                        </Button>
                    </div>
                </div>

                <EvaluationEditContexteSection evaluation={evaluation} />

                <EvaluationEditForm
                    evaluation={evaluation}
                    type_evaluations={type_evaluations}
                    retourUrl={evaluations().url}
                    formulaire={ProfesseurEvaluationController.update.form(
                        evaluation.id,
                    )}
                />
            </div>
        </AppLayout>
    );
}

export default Edit;
