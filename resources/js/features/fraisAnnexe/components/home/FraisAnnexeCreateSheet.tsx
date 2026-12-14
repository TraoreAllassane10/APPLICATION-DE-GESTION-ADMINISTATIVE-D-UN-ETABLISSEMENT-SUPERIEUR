import FraisAnnexeController from '@/actions/App/Modules/FraisAnnexe/Controllers/FraisAnnexeController';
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
import FraisAnnexeFormFields from '@/features/fraisAnnexe/components/FraisAnnexeFormFields';
import { AnneeOption } from '@/features/fraisAnnexe/types/fraisAnnexe.types';
import { Form } from '@inertiajs/react';
import { CirclePlus } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface FraisAnnexeCreateSheetProps {
    annees: AnneeOption[];
    anneesDejaConfigurees: number[];
    anneeTravailId: number | null;
}

// Bouton « Définir des frais annexes » et panneau latéral de création
export default function FraisAnnexeCreateSheet({
    annees,
    anneesDejaConfigurees,
    anneeTravailId,
}: FraisAnnexeCreateSheetProps) {
    const [ouvert, setOuvert] = useState(false);

    const anneesDisponibles = annees.filter(
        (annee) => !anneesDejaConfigurees.includes(annee.id),
    );

    // Année de travail présélectionnée si elle n'a pas encore de frais, sinon la plus récente disponible
    const anneeParDefaut =
        anneeTravailId !== null &&
        !anneesDejaConfigurees.includes(anneeTravailId)
            ? anneeTravailId
            : (anneesDisponibles[0]?.id ?? null);

    return (
        <Sheet open={ouvert} onOpenChange={setOuvert}>
            <SheetTrigger asChild>
                <Button className="cursor-pointer">
                    <CirclePlus aria-hidden="true" />
                    Définir des frais annexes
                </Button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Nouveaux frais annexes</SheetTitle>
                    <SheetDescription>
                        Un seul montant de frais annexes par année.
                    </SheetDescription>
                </SheetHeader>

                {anneesDisponibles.length === 0 ? (
                    <p className="px-4 text-sm text-muted-foreground">
                        Toutes les années ont déjà leurs frais annexes. Modifiez
                        le montant d'une année depuis le tableau.
                    </p>
                ) : (
                    <Form
                        {...FraisAnnexeController.store.form()}
                        resetOnSuccess
                        options={{ preserveScroll: true }}
                        onSuccess={() => {
                            setOuvert(false);
                            toast.success('Frais annexes enregistrés !');
                        }}
                        className="flex flex-1 flex-col"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div className="grid flex-1 auto-rows-min gap-6 px-4">
                                    <FraisAnnexeFormFields
                                        errors={errors}
                                        annees={annees}
                                        anneesDejaConfigurees={
                                            anneesDejaConfigurees
                                        }
                                        valeurs={{ annee_id: anneeParDefaut }}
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
