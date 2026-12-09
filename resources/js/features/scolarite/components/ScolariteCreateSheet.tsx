import ScolariteController from '@/actions/App/Modules/Scolarite/Controllers/ScolariteController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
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
import { Annee, DataNiveau } from '@/types';
import { Form } from '@inertiajs/react';
import { PlusCircle } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface ScolariteCreateSheetProps {
    annee: Annee;
    niveaux: DataNiveau[];
    types: string[];
}

// Bouton « Nouvelle scolarité » et panneau latéral de création (année de travail)
export default function ScolariteCreateSheet({
    annee,
    niveaux,
    types,
}: ScolariteCreateSheetProps) {
    const [ouvert, setOuvert] = useState(false);

    return (
        <Sheet open={ouvert} onOpenChange={setOuvert}>
            <SheetTrigger asChild>
                <Button className="cursor-pointer">
                    <PlusCircle className="h-4 w-4" />
                    Nouvelle scolarité
                </Button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Nouvelle scolarité</SheetTitle>
                    <SheetDescription>
                        Une seule scolarité par classe et par type pour l'année.
                    </SheetDescription>
                </SheetHeader>

                {niveaux.length === 0 ? (
                    <p className="px-4 text-sm text-muted-foreground">
                        Aucune classe enregistrée. Créez d'abord une classe.
                    </p>
                ) : (
                    <Form
                        {...ScolariteController.store.form()}
                        resetOnSuccess
                        options={{ preserveScroll: true }}
                        onSuccess={() => {
                            setOuvert(false);
                            toast.success('Scolarité créée avec succès !');
                        }}
                        className="flex flex-1 flex-col"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div className="grid flex-1 auto-rows-min gap-6 px-4">
                                    <input
                                        type="hidden"
                                        name="annee_id"
                                        value={annee.id}
                                    />
                                    <div className="grid gap-3">
                                        <Label htmlFor="scolarite-annee">
                                            Année académique
                                        </Label>
                                        <Input
                                            id="scolarite-annee"
                                            value={annee.libelle}
                                            disabled
                                        />
                                        <InputError message={errors.annee_id} />
                                    </div>

                                    <div className="grid gap-3">
                                        <Label htmlFor="scolarite-type">
                                            Type de scolarité
                                        </Label>
                                        <NativeSelect
                                            id="scolarite-type"
                                            name="type"
                                            className="w-full"
                                            defaultValue=""
                                            required
                                            aria-invalid={!!errors.type}
                                        >
                                            <NativeSelectOption
                                                value=""
                                                disabled
                                            >
                                                Sélectionner le type de
                                                scolarité
                                            </NativeSelectOption>
                                            {types.map((type) => (
                                                <NativeSelectOption
                                                    key={type}
                                                    value={type}
                                                >
                                                    {type}
                                                </NativeSelectOption>
                                            ))}
                                        </NativeSelect>
                                        <InputError message={errors.type} />
                                    </div>

                                    <div className="grid gap-3">
                                        <Label htmlFor="scolarite-niveau">
                                            Niveau
                                        </Label>
                                        <NativeSelect
                                            id="scolarite-niveau"
                                            name="niveau_id"
                                            className="w-full"
                                            defaultValue=""
                                            required
                                            aria-invalid={!!errors.niveau_id}
                                        >
                                            <NativeSelectOption
                                                value=""
                                                disabled
                                            >
                                                Sélectionner un niveau
                                            </NativeSelectOption>
                                            {niveaux.map((niveau) => (
                                                <NativeSelectOption
                                                    key={niveau.id}
                                                    value={String(niveau.id)}
                                                >
                                                    {niveau.nom}
                                                </NativeSelectOption>
                                            ))}
                                        </NativeSelect>
                                        <InputError
                                            message={errors.niveau_id}
                                        />
                                    </div>

                                    <div className="grid gap-3">
                                        <Label htmlFor="scolarite-montant">
                                            Montant (FCFA)
                                        </Label>
                                        <Input
                                            id="scolarite-montant"
                                            name="montant"
                                            type="number"
                                            min={1}
                                            step={1}
                                            required
                                            aria-invalid={!!errors.montant}
                                        />
                                        <InputError message={errors.montant} />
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
                )}
            </SheetContent>
        </Sheet>
    );
}
