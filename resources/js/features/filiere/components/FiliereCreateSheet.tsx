import FiliereController from '@/actions/App/Modules/Filiere/Controllers/FiliereController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Form } from '@inertiajs/react';
import { PlusCircle } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

// Bouton « Ajouter une filière » et panneau latéral de création
export default function FiliereCreateSheet() {
    const [ouvert, setOuvert] = useState(false);

    return (
        <Sheet open={ouvert} onOpenChange={setOuvert}>
            <SheetTrigger asChild>
                <Button className="cursor-pointer">
                    <PlusCircle className="h-4 w-4" />
                    Ajouter une filière
                </Button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Nouvelle filière</SheetTitle>
                    <SheetDescription>
                        Ajouter une nouvelle filière
                    </SheetDescription>
                </SheetHeader>

                <Form
                    {...FiliereController.store.form()}
                    resetOnSuccess
                    options={{ preserveScroll: true }}
                    onSuccess={() => {
                        setOuvert(false);
                        toast.success('Filière créée avec succès !');
                    }}
                    className="flex flex-1 flex-col"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid flex-1 auto-rows-min gap-6 px-4">
                                <div className="grid gap-3">
                                    <Label htmlFor="filiere-nom">
                                        Nom de la filière
                                    </Label>
                                    <Input
                                        id="filiere-nom"
                                        name="nom"
                                        required
                                        autoFocus
                                        aria-invalid={!!errors.nom}
                                    />
                                    <InputError message={errors.nom} />
                                </div>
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
