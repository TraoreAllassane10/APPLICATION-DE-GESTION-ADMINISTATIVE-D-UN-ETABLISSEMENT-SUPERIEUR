import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import { Spinner } from '@/components/ui/spinner';
import useCours from '@/features/cours/hooks/useCours';
import { Cours } from '@/features/cours/types/cours.types';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import toast from 'react-hot-toast';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Cours',
        href: '/cours',
    },
    {
        title: 'Modification',
        href: '#',
    },
];

// Type des données du professeur
interface Professeur {
    id: number;
    nom: string;
    prenom: string;
}

interface ProfesseurProps {
    cours: Cours;
    types_enseignement: string[];
    professeurs: {
        data: Professeur[];
    };
    [key: string]: unknown;
}

const Edit = () => {
    const { cours, types_enseignement } = usePage<ProfesseurProps>().props;

    const [nom, setNom] = useState(cours.nom);
    const [type_enseignement, setTypeEnseignement] = useState(
        cours.type_enseignement,
    );

    const { updateCours, loading } = useCours();

    // Mise à jour d'un cours (le hook redirige vers la liste en cas de succès)
    const handleUpdate = (e: FormEvent) => {
        e.preventDefault();

        // Vérification des données
        if (nom.trim() === '' || type_enseignement === '') {
            toast.error('Veuillez remplir tous les champs');
            return;
        }

        updateCours(cours.id, {
            nom,
            type_enseignement,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Modifier un cours" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <Card
                    role="region"
                    aria-labelledby="titre-modification-cours"
                    className="gap-6 rounded-lg p-6 shadow-sm"
                >
                    <div>
                        <h1
                            id="titre-modification-cours"
                            className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground"
                        >
                            Modification d'un cours
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Mettez à jour le nom du cours et son type
                            d'enseignement.
                        </p>
                    </div>

                    <form
                        onSubmit={handleUpdate}
                        className="flex flex-col gap-6"
                    >
                        <div className="flex flex-col gap-2">
                            <Label
                                htmlFor="cours-nom"
                                className="text-sm font-medium text-foreground"
                            >
                                Nom du cours
                            </Label>
                            <Input
                                id="cours-nom"
                                value={nom}
                                onChange={(e) => setNom(e.target.value)}
                                required
                                className="h-10"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label
                                htmlFor="cours-type"
                                className="text-sm font-medium text-foreground"
                            >
                                Type d'enseignement
                            </Label>
                            <NativeSelect
                                id="cours-type"
                                className="h-10 w-full"
                                value={type_enseignement}
                                onChange={(e) =>
                                    setTypeEnseignement(e.target.value)
                                }
                                required
                            >
                                <NativeSelectOption value="" disabled>
                                    Sélectionner un type
                                </NativeSelectOption>
                                {types_enseignement.map((type) => (
                                    <NativeSelectOption key={type} value={type}>
                                        {type}
                                    </NativeSelectOption>
                                ))}
                            </NativeSelect>
                        </div>

                        <div className="flex items-center justify-end gap-2 border-t pt-4">
                            <Button variant="outline" asChild>
                                <Link href="/cours">Annuler</Link>
                            </Button>
                            <Button
                                type="submit"
                                disabled={loading}
                                className="px-6"
                            >
                                {loading && <Spinner />}
                                Mettre à jour
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </AppLayout>
    );
};

export default Edit;
