import FraisAnnexeController from '@/actions/App/Modules/FraisAnnexe/Controllers/FraisAnnexeController';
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
import { FraisAnnexe } from '@/features/fraisAnnexe/types/fraisAnnexe.types';
import { fmt } from '@/utils/util';
import { Form } from '@inertiajs/react';
import toast from 'react-hot-toast';

interface FraisAnnexeDeleteDialogProps {
    frais: FraisAnnexe | null;
    onFermer: () => void;
}

// Confirmation de suppression des frais annexes d'une année
export default function FraisAnnexeDeleteDialog({
    frais,
    onFermer,
}: FraisAnnexeDeleteDialogProps) {
    return (
        <AlertDialog
            open={frais !== null}
            onOpenChange={(open) => {
                if (!open) onFermer();
            }}
        >
            <AlertDialogContent>
                {frais && (
                    <Form
                        {...FraisAnnexeController.delete.form(frais.id)}
                        options={{ preserveScroll: true }}
                        onSuccess={() => {
                            onFermer();
                            toast.success('Frais annexes supprimés !');
                        }}
                        className="grid gap-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Supprimer les frais annexes de{' '}
                                        {frais.annee?.libelle} ?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Les frais de {fmt(frais.montant)} seront
                                        supprimés. Les inscriptions existantes
                                        ne changent pas, mais aucune nouvelle
                                        inscription ne sera possible sur cette
                                        année tant que de nouveaux frais ne
                                        seront pas définis.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>

                                <InputError message={errors.frais} />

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
