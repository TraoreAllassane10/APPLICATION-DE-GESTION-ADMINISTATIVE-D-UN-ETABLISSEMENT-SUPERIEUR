import UserController from '@/actions/App/Modules/Utilisateur/Controllers/UserController';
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
import { Utilisateur } from '@/features/utilisateur/types/utilisateur.types';
import { Form } from '@inertiajs/react';
import toast from 'react-hot-toast';

interface UtilisateurDeleteDialogProps {
    utilisateur: Utilisateur | null;
    onFermer: () => void;
}

// Confirmation de suppression d'un compte utilisateur
export default function UtilisateurDeleteDialog({
    utilisateur,
    onFermer,
}: UtilisateurDeleteDialogProps) {
    return (
        <AlertDialog
            open={utilisateur !== null}
            onOpenChange={(open) => {
                if (!open) onFermer();
            }}
        >
            <AlertDialogContent>
                {utilisateur && (
                    <Form
                        {...UserController.delete.form(utilisateur.id)}
                        options={{ preserveScroll: true }}
                        onSuccess={() => {
                            onFermer();
                            toast.success('Utilisateur supprimé !');
                        }}
                        className="grid gap-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Supprimer le compte de{' '}
                                        {utilisateur.name} ?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Cette action est irréversible. La
                                        personne ne pourra plus se connecter ;
                                        l'historique de ses actions est
                                        conservé.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>

                                <InputError message={errors.utilisateur} />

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
