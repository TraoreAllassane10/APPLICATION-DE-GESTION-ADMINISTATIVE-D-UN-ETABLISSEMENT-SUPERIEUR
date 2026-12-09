import NiveauController from '@/actions/App/Modules/Niveau/Controllers/NiveauController';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import NiveauFormFields from '@/features/niveau/components/NiveauFormFields';
import { FiliereData } from '@/types';
import { Form } from '@inertiajs/react';
import toast from 'react-hot-toast';

interface NiveauEditFormProps {
    niveau: { id: number; nom: string; filiere_id: number };
    filieres: FiliereData[];
}

// Formulaire de modification d'un niveau (redirige vers la liste en cas de succès)
export default function NiveauEditForm({
    niveau,
    filieres,
}: NiveauEditFormProps) {
    return (
        <Form
            {...NiveauController.update.form(niveau.id)}
            onSuccess={() => toast.success('Niveau modifié avec succès !')}
            className="space-y-6"
        >
            {({ errors, processing }) => (
                <>
                    <NiveauFormFields
                        errors={errors}
                        filieres={filieres}
                        valeurs={{
                            nom: niveau.nom,
                            filiere_id: niveau.filiere_id,
                        }}
                    />

                    <div className="flex justify-end">
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner />}
                            Mettre à jour
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}
