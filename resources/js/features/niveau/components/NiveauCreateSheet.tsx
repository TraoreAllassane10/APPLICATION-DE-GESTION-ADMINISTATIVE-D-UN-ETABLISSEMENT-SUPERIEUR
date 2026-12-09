import NiveauController from '@/actions/App/Modules/Niveau/Controllers/NiveauController';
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
import NiveauFormFields from '@/features/niveau/components/NiveauFormFields';
import { FiliereData } from '@/types';
import { Form } from '@inertiajs/react';
import { PlusCircle } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface NiveauCreateSheetProps {
    filieres: FiliereData[];
}

// Bouton « Ajouter un niveau » et panneau latéral de création
export default function NiveauCreateSheet({
    filieres,
}: NiveauCreateSheetProps) {
    const [ouvert, setOuvert] = useState(false);

    return (
        <Sheet open={ouvert} onOpenChange={setOuvert}>
            <SheetTrigger asChild>
                <Button className="cursor-pointer gap-2">
                    <PlusCircle className="h-4 w-4" />
                    Ajouter un niveau
                </Button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Nouveau niveau</SheetTitle>
                    <SheetDescription>
                        Renseignez les informations du nouveau niveau.
                    </SheetDescription>
                </SheetHeader>

                {filieres.length === 0 ? (
                    <p className="px-4 text-sm text-muted-foreground">
                        Aucune filière enregistrée. Créez d'abord une filière.
                    </p>
                ) : (
                    <Form
                        {...NiveauController.store.form()}
                        resetOnSuccess
                        options={{ preserveScroll: true }}
                        onSuccess={() => {
                            setOuvert(false);
                            toast.success('Niveau créé avec succès !');
                        }}
                        className="flex flex-1 flex-col"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div className="grid flex-1 auto-rows-min gap-6 px-4">
                                    <NiveauFormFields
                                        errors={errors}
                                        filieres={filieres}
                                    />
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
                )}
            </SheetContent>
        </Sheet>
    );
}
