import NiveauController from '@/actions/App/Modules/Niveau/Controllers/NiveauController';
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
import { DataNiveau } from '@/types';
import { Form } from '@inertiajs/react';
import toast from 'react-hot-toast';

interface NiveauDeleteDialogProps {
    niveau: DataNiveau | null;
    onFermer: () => void;
}

// Confirmation de suppression d'un niveau
export default function NiveauDeleteDialog({
    niveau,
    onFermer,
}: NiveauDeleteDialogProps) {
    return (
        <AlertDialog
            open={niveau !== null}
            onOpenChange={(open) => {
                if (!open) onFermer();
            }}
        >
            <AlertDialogContent>
                {niveau && (
                    <Form
                        {...NiveauController.delete.form(niveau.id)}
                        options={{ preserveScroll: true }}
                        onSuccess={() => {
                            onFermer();
                            toast.success('Niveau supprimé !');
                        }}
                        className="grid gap-4"
                    >
                        {({ processing }) => (
                            <>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Supprimer le niveau {niveau.nom} ?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Cette action est irréversible. La
                                        suppression de ce niveau peut entraîner
                                        une perte de données liées
                                        (inscriptions, scolarités, séances,
                                        etc.).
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
