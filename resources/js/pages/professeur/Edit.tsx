import ProfesseurController from '@/actions/App/Modules/Professeur/Controllers/ProfesseurController';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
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
import toast from 'react-hot-toast';

interface ProfesseurEditProps {
    // annee_academiques ne contient que l'année de travail (filtrée par le contrôleur)
    professeur: Professeur;
    [key: string]: unknown;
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

            <div className="p-6">
                <div className="mb-6">
                    <Link
                        href={professeurIndex()}
                        className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" /> Retour aux
                        enseignants
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Modification des données de l'enseignant
                    </h1>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        Remplissez les informations pour la modification.
                    </p>
                </div>

                <Form
                    {...ProfesseurController.update.form(professeur.id)}
                    onSuccess={() =>
                        toast.success('Enseignant modifié avec succès !')
                    }
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <Card className="shadow-sm">
                                <CardHeader className="pb-4">
                                    <CardTitle>
                                        Informations sur l'identité
                                    </CardTitle>
                                    <CardDescription>
                                        Informations personnelles de
                                        l'enseignant.
                                    </CardDescription>
                                </CardHeader>
                                <Separator />
                                <CardContent>
                                    <ProfesseurIdentiteFields
                                        errors={errors}
                                        valeurs={professeur}
                                    />
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-4">
                                    <CardTitle>
                                        Informations sur la fonction
                                    </CardTitle>
                                    <CardDescription>
                                        Pour l'année de travail.
                                    </CardDescription>
                                </CardHeader>
                                <Separator />
                                <CardContent>
                                    <ProfesseurFonctionFields
                                        errors={errors}
                                        valeurs={fonction}
                                    />
                                </CardContent>
                            </Card>

                            <div className="flex justify-between">
                                <Button variant="outline" asChild>
                                    <Link href={professeurIndex()}>Retour</Link>
                                </Button>

                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="transition duration-300 hover:bg-red-800"
                                >
                                    {processing ? <Spinner /> : <CheckCircle />}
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
