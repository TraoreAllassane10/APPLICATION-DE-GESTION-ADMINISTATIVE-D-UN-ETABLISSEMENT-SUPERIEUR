import PaiementController from '@/actions/App/Modules/Paiement/Controllers/PaiementController';
import InputError from '@/components/input-error';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { fmt } from '@/utils/util';
import { Form } from '@inertiajs/react';
import toast from 'react-hot-toast';

export interface PaiementASupprimer {
    id: number;
    reference: string;
    montant: number;
}

interface PaiementDeleteDialogProps {
    paiement: PaiementASupprimer | null;
    onFermer: () => void;
}

// Confirmation de suppression d'un paiement (Administrateur et Comptable).
// La fenêtre reste ouverte et affiche l'erreur si le serveur refuse.
export default function PaiementDeleteDialog({
    paiement,
    onFermer,
}: PaiementDeleteDialogProps) {
    return (
        <AlertDialog
            open={paiement !== null}
            onOpenChange={(open) => {
                if (!open) onFermer();
            }}
        >
            <AlertDialogContent>
                {paiement && (
                    <Form
                        {...PaiementController.delete.form(paiement.id)}
                        options={{ preserveScroll: true, preserveState: true }}
                        onSuccess={() => {
                            onFermer();
                            toast.success('Paiement supprimé !');
                        }}
                        className="grid gap-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Supprimer le paiement{' '}
                                        {paiement.reference} ?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Le paiement de {fmt(paiement.montant)}{' '}
                                        sera retiré et le reste à payer de
                                        l'inscription augmentera d'autant. Les
                                        reçus déjà imprimés ne seront plus
                                        valables.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>

                                <InputError message={errors.paiement} />

                                <AlertDialogFooter>
                                    <AlertDialogCancel type="button">
                                        Annuler
                                    </AlertDialogCancel>
                                    <Button
                                        type="submit"
                                        variant="destructive"
                                        disabled={processing}
                                    >
                                        {processing && <Spinner />}
                                        Supprimer
                                    </Button>
                                </AlertDialogFooter>
                            </>
                        )}
                    </Form>
                )}
            </AlertDialogContent>
        </AlertDialog>
    );
}
