import FiliereController from '@/actions/App/Modules/Filiere/Controllers/FiliereController';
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
import { Filiere } from '@/features/filiere/types/filiere.types';
import { Form } from '@inertiajs/react';
import toast from 'react-hot-toast';

interface FiliereDeleteDialogProps {
    filiere: Filiere | null;
    onFermer: () => void;
}

// Confirmation de suppression d'une filière (supprime ses classes en cascade)
export default function FiliereDeleteDialog({
    filiere,
    onFermer,
}: FiliereDeleteDialogProps) {
    return (
        <AlertDialog
            open={filiere !== null}
            onOpenChange={(open) => {
                if (!open) onFermer();
            }}
        >
            <AlertDialogContent>
                {filiere && (
                    <Form
                        {...FiliereController.delete.form(filiere.id)}
                        options={{ preserveScroll: true }}
                        onSuccess={() => {
                            onFermer();
                            toast.success('Filière supprimée !');
                        }}
                        className="grid gap-4"
                    >
                        {({ processing }) => (
                            <>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Supprimer la filière {filiere.nom} ?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Cette action est irréversible. Toutes
                                        les classes de cette filière seront
                                        supprimées, ainsi que les données liées
                                        (inscriptions aux classes, scolarités,
                                        enseignements…).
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
