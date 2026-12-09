import AnneeAcademiqueController from '@/actions/App/Modules/AnneeAcademique/controllers/AnneeAcademiqueController';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import AnneeFormFields from '@/features/annee/components/AnneeFormFields';
import { AnneeEditProps } from '@/features/annee/types/annee.types';
import AppLayout from '@/layouts/app-layout';
import { annee as anneeRoute } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { Form, Head, usePage } from '@inertiajs/react';
import toast from 'react-hot-toast';

const Edit = () => {
    const { annee } = usePage<AnneeEditProps>().props;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Années', href: anneeRoute().url },
        {
            title: 'Modification',
            href: AnneeAcademiqueController.edit(annee.id).url,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Modifier l'année ${annee.libelle}`} />

            <div className="p-4">
                <Card className="p-4">
                    <h1 className="mb-6 text-xl font-semibold">
                        Modification d'une année
                    </h1>

                    <Form
                        {...AnneeAcademiqueController.update.form(annee.id)}
                        onSuccess={() =>
                            toast.success(
                                'Année académique modifiée avec succès !',
                            )
                        }
                        className="space-y-6"
                    >
                        {({ errors, processing }) => (
                            <>
                                <AnneeFormFields
                                    errors={errors}
                                    valeurs={annee}
                                />

                                <div className="flex justify-end">
                                    <Button type="submit" disabled={processing}>
                                        {processing && <Spinner />}
                                        Mettre à jour
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                </Card>
            </div>
        </AppLayout>
    );
};

export default Edit;
