import FiliereController from '@/actions/App/Modules/Filiere/Controllers/FiliereController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Filiere } from '@/features/filiere/types/filiere.types';
import { filiere as filiereIndex } from '@/routes';
import { Form, Link } from '@inertiajs/react';
import toast from 'react-hot-toast';

interface FiliereEditFormProps {
    filiere: Filiere;
}

// Formulaire de modification d'une filière (redirige vers la liste en cas de succès)
export default function FiliereEditForm({ filiere }: FiliereEditFormProps) {
    return (
        <Form
            {...FiliereController.update.form(filiere.id)}
            onSuccess={() => toast.success('Filière modifiée avec succès !')}
            className="flex flex-col gap-6"
        >
            {({ errors, processing }) => (
                <>
                    <div className="flex flex-col gap-2">
                        <Label
                            htmlFor="filiere-nom"
                            className="text-sm font-medium text-foreground"
                        >
                            Nom de la filière
                        </Label>
                        <Input
                            id="filiere-nom"
                            name="nom"
                            defaultValue={filiere.nom}
                            required
                            aria-invalid={!!errors.nom}
                            className="h-10"
                        />
                        <InputError message={errors.nom} />
                    </div>

                    <div className="flex items-center justify-end gap-2 border-t pt-4">
                        <Button variant="outline" asChild>
                            <Link href={filiereIndex().url}>Annuler</Link>
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="px-6"
                        >
                            {processing && <Spinner />}
                            Mettre à jour
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}
