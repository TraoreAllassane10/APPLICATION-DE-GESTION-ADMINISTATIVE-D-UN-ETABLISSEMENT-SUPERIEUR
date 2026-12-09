import AnneeAcademiqueController from '@/actions/App/Modules/AnneeAcademique/controllers/AnneeAcademiqueController';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import AnneeFormFields from '@/features/annee/components/AnneeFormFields';
import { Form } from '@inertiajs/react';
import { useState } from 'react';
import toast from 'react-hot-toast';

// Bouton « Nouvelle année » et panneau latéral de création
export default function AnneeCreateSheet() {
    const [ouvert, setOuvert] = useState(false);

    return (
        <Sheet open={ouvert} onOpenChange={setOuvert}>
            <SheetTrigger asChild>
                <Button className="cursor-pointer">Nouvelle année</Button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Nouvelle année académique</SheetTitle>
                    <SheetDescription>
                        Ajouter une année académique
                    </SheetDescription>
                </SheetHeader>

                <Form
                    {...AnneeAcademiqueController.store.form()}
                    resetOnSuccess
                    options={{ preserveScroll: true }}
                    onSuccess={() => {
                        setOuvert(false);
                        toast.success('Année académique créée avec succès !');
                    }}
                    className="flex flex-1 flex-col"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid flex-1 auto-rows-min gap-6 px-4">
                                <AnneeFormFields errors={errors} />
                            </div>
                            <SheetFooter>
                                <Button type="submit" disabled={processing}>
                                    {processing && <Spinner />}
                                    Enregistrer
                                </Button>
                                <SheetClose asChild>
                                    <Button type="button" variant="outline">
                                        Fermer
                                    </Button>
                                </SheetClose>
                            </SheetFooter>
                        </>
                    )}
                </Form>
            </SheetContent>
        </Sheet>
    );
}
