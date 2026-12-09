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
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import FraisAnnexeFormFields from '@/features/fraisAnnexe/components/FraisAnnexeFormFields';
import {
    AnneeOption,
    FraisAnnexe,
} from '@/features/fraisAnnexe/types/fraisAnnexe.types';
import { Form } from '@inertiajs/react';
import toast from 'react-hot-toast';

interface FraisAnnexeEditSheetProps {
    frais: FraisAnnexe | null;
    annees: AnneeOption[];
    anneesDejaConfigurees: number[];
    onFermer: () => void;
}

// Panneau latéral de modification des frais annexes d'une année
export default function FraisAnnexeEditSheet({
    frais,
    annees,
    anneesDejaConfigurees,
    onFermer,
}: FraisAnnexeEditSheetProps) {
    return (
        <Sheet
            open={frais !== null}
            onOpenChange={(open) => {
                if (!open) onFermer();
            }}
        >
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Modifier les frais annexes</SheetTitle>
                    <SheetDescription>
                        {frais?.annee?.libelle ?? ''}
                    </SheetDescription>
                </SheetHeader>

                {frais && (
                    <Form
                        // key : réinitialise les valeurs par défaut à chaque ligne ouverte
                        key={frais.id}
                        {...FraisAnnexeController.update.form(frais.id)}
                        options={{ preserveScroll: true }}
                        onSuccess={() => {
                            onFermer();
                            toast.success('Frais annexes modifiés !');
                        }}
                        className="flex flex-1 flex-col"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div className="grid flex-1 auto-rows-min gap-6 px-4">
                                    <FraisAnnexeFormFields
                                        errors={errors}
                                        annees={annees}
                                        // L'année de la ligne reste sélectionnable
                                        anneesDejaConfigurees={anneesDejaConfigurees.filter(
                                            (id) =>
                                                id !==
                                                frais.annee_universitaire_id,
                                        )}
                                        valeurs={{
                                            annee_id:
                                                frais.annee_universitaire_id,
                                            montant: frais.montant,
                                        }}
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
