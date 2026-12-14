import ProfesseurController from '@/actions/App/Modules/Professeur/Controllers/ProfesseurController';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import ProfesseurFonctionFields from '@/features/professeur/components/form/ProfesseurFonctionFields';
import ProfesseurIdentiteFields from '@/features/professeur/components/form/ProfesseurIdentiteFields';
import {
    InformationsFonction,
    Professeur,
} from '@/features/professeur/types/professeur.types';
import AppLayout from '@/layouts/app-layout';
import { professeur as professeurIndex } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { Form, Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { ReactNode } from 'react';
import toast from 'react-hot-toast';

interface ProfesseurEditProps {
    // annee_academiques ne contient que l'année de travail (filtrée par le contrôleur)
    professeur: Professeur;
    [key: string]: unknown;
}

interface SectionFormulaireProps {
    id: string;
    titre: string;
    description: string;
    children: ReactNode;
}

// Carte d'une section du formulaire : en-tête séparé du contenu par une bordure
function SectionFormulaire({
    id,
    titre,
    description,
    children,
}: SectionFormulaireProps) {
    return (
        <Card
            role="region"
            aria-labelledby={id}
            className="gap-0 rounded-lg py-0 shadow-sm"
        >
            <div className="border-b p-6">
                <h2
                    id={id}
                    className="text-lg font-semibold text-chart-3 dark:text-foreground"
                >
                    {titre}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    {description}
                </p>
            </div>
            <div className="p-6">{children}</div>
        </Card>
    );
}

const Edit = () => {
    const { professeur } = usePage<ProfesseurEditProps>().props;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Professeurs', href: professeurIndex().url },
        {
            title: 'Modification',
            href: ProfesseurController.edit(professeur.id).url,
        },
    ];

    // Informations de la fonction pour l'année de travail
    const fonction: InformationsFonction | undefined =
        professeur.annee_academiques?.[0]?.pivot;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Modifier ${professeur.nom_prenom}`} />

            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <div className="flex flex-col gap-2">
                    <div>
                        <Link
                            href={professeurIndex()}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Retour aux enseignants
                        </Link>
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                            Modification des données de l'enseignant
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Remplissez les informations pour la modification.
                        </p>
                    </div>
                </div>

                <Form
                    {...ProfesseurController.update.form(professeur.id)}
                    onSuccess={() =>
                        toast.success('Enseignant modifié avec succès !')
                    }
                    className="flex flex-col gap-6"
                >
                    {({ errors, processing }) => (
                        <>
                            <SectionFormulaire
                                id="titre-info-identite"
                                titre="Informations sur l'identité"
                                description="Informations personnelles de l'enseignant."
                            >
                                <ProfesseurIdentiteFields
                                    errors={errors}
                                    valeurs={professeur}
                                />
                            </SectionFormulaire>

                            <SectionFormulaire
                                id="titre-info-fonction"
                                titre="Informations sur la fonction"
                                description="Pour l'année de travail."
                            >
                                <ProfesseurFonctionFields
                                    errors={errors}
                                    valeurs={fonction}
                                />
                            </SectionFormulaire>

                            <div className="flex items-center justify-between gap-4">
                                <Button variant="outline" asChild>
                                    <Link href={professeurIndex()}>Retour</Link>
                                </Button>

                                <Button type="submit" disabled={processing}>
                                    {processing ? (
                                        <Spinner />
                                    ) : (
                                        <CheckCircle aria-hidden="true" />
                                    )}
                                    {processing
                                        ? 'Modification...'
                                        : 'Modifier'}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </AppLayout>
    );
};

export default Edit;
