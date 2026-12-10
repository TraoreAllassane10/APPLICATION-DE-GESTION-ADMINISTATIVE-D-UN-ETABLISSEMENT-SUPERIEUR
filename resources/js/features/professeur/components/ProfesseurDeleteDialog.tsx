import ProfesseurController from '@/actions/App/Modules/Professeur/Controllers/ProfesseurController';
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
import { Professeur } from '@/features/professeur/types/professeur.types';
import { Form } from '@inertiajs/react';
import toast from 'react-hot-toast';

interface ProfesseurDeleteDialogProps {
    professeur: Professeur | null;
    onFermer: () => void;
}

// Confirmation de suppression d'un enseignant de l'année de travail
export default function ProfesseurDeleteDialog({
    professeur,
    onFermer,
}: ProfesseurDeleteDialogProps) {
    return (
        <AlertDialog
            open={professeur !== null}
            onOpenChange={(open) => {
                if (!open) onFermer();
            }}
        >
            <AlertDialogContent>
                {professeur && (
                    <Form
                        {...ProfesseurController.delete.form(professeur.id)}
                        options={{ preserveScroll: true }}
                        onSuccess={() => {
                            onFermer();
                            toast.success('Enseignant supprimé !');
                        }}
                        className="grid gap-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Supprimer {professeur.nom_prenom} ?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        L'enseignant est retiré de l'année de
                                        travail. S'il n'est inscrit sur aucune
                                        autre année, sa fiche, ses enseignements
                                        (évaluations, notes…) et son compte de
                                        connexion sont supprimés définitivement.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>

                                <InputError message={errors.professeur} />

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
