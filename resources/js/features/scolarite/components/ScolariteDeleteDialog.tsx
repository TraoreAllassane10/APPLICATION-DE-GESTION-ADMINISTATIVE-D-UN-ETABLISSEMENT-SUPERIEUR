import ScolariteController from '@/actions/App/Modules/Scolarite/Controllers/ScolariteController';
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
import { Scolarite } from '@/types';
import { fmt } from '@/utils/util';
import { Form } from '@inertiajs/react';
import toast from 'react-hot-toast';

interface ScolariteDeleteDialogProps {
    scolarite: Scolarite | null;
    onFermer: () => void;
}

// Confirmation de suppression d'une scolarité
export default function ScolariteDeleteDialog({
    scolarite,
    onFermer,
}: ScolariteDeleteDialogProps) {
    return (
        <AlertDialog
            open={scolarite !== null}
            onOpenChange={(open) => {
                if (!open) onFermer();
            }}
        >
            <AlertDialogContent>
                {scolarite && (
                    <Form
                        {...ScolariteController.delete.form(scolarite.id)}
                        options={{ preserveScroll: true }}
                        onSuccess={() => {
                            onFermer();
                            toast.success('Scolarité supprimée !');
                        }}
                        className="grid gap-4"
                    >
                        {({ processing }) => (
                            <>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Supprimer la scolarité «{' '}
                                        {scolarite.type} » de{' '}
                                        {scolarite.niveau.nom} ?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        La scolarité de {fmt(scolarite.montant)}{' '}
                                        sera supprimée. Les inscriptions
                                        existantes ne changent pas, mais les
                                        nouvelles inscriptions de ce type dans
                                        cette classe seront refusées tant qu'une
                                        scolarité ne sera pas redéfinie.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>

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
