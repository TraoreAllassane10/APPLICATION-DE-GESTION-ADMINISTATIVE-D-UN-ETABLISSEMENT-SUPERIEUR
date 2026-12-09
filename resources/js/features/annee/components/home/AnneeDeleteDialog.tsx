import AnneeAcademiqueController from '@/actions/App/Modules/AnneeAcademique/controllers/AnneeAcademiqueController';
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
import { Annee } from '@/types';
import { Form } from '@inertiajs/react';
import toast from 'react-hot-toast';

interface AnneeDeleteDialogProps {
    annee: Annee | null;
    onFermer: () => void;
}

// Confirmation de suppression : la fenêtre reste ouverte et affiche l'erreur si le serveur refuse
export default function AnneeDeleteDialog({
    annee,
    onFermer,
}: AnneeDeleteDialogProps) {
    return (
        <AlertDialog
            open={annee !== null}
            onOpenChange={(open) => {
                if (!open) onFermer();
            }}
        >
            <AlertDialogContent>
                {annee && (
                    <Form
                        {...AnneeAcademiqueController.delete.form(annee.id)}
                        options={{ preserveScroll: true }}
                        onSuccess={() => {
                            onFermer();
                            toast.success('Année académique supprimée !');
                        }}
                        className="grid gap-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Supprimer l'année {annee.libelle} ?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Attention ! La suppression d'une année
                                        académique entraînera la suppression de
                                        tous les enregistrements liés à cette
                                        année.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>

                                <InputError message={errors.annee} />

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
