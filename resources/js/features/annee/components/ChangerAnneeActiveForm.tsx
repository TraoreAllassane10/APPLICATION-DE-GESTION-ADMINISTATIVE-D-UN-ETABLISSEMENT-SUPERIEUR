import AnneeAcademiqueController from '@/actions/App/Modules/AnneeAcademique/controllers/AnneeAcademiqueController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import { Spinner } from '@/components/ui/spinner';
import { Annee } from '@/types';
import { Form } from '@inertiajs/react';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface ChangerAnneeActiveFormProps {
    annees: Annee[];
}

// Choix de l'année de travail de l'utilisateur connecté
export default function ChangerAnneeActiveForm({
    annees,
}: ChangerAnneeActiveFormProps) {
    const [anneeChoisie, setAnneeChoisie] = useState('');

    return (
        <div className="flex flex-col gap-2">
            <Label htmlFor="annee_active">Années académiques</Label>

            <div className="flex gap-2">
                <NativeSelect
                    id="annee_active"
                    className="w-full"
                    value={anneeChoisie}
                    onChange={(e) => setAnneeChoisie(e.target.value)}
                >
                    <NativeSelectOption value="">
                        Changer d'année
                    </NativeSelectOption>

                    {annees.map((annee) => (
                        <NativeSelectOption key={annee.id} value={annee.id}>
                            {annee.libelle}
                        </NativeSelectOption>
                    ))}
                </NativeSelect>

                {anneeChoisie && (
                    <Form
                        {...AnneeAcademiqueController.changeAnneeActive.form(
                            Number(anneeChoisie),
                        )}
                        onSuccess={() =>
                            toast.success("L'année académique a été changée !")
                        }
                        onError={() =>
                            toast.error(
                                "Impossible de changer d'année académique.",
                            )
                        }
                    >
                        {({ processing, errors }) => (
                            <>
                                <Button
                                    type="submit"
                                    variant="destructive"
                                    disabled={processing}
                                >
                                    {processing && <Spinner />}
                                    Changer
                                </Button>
                                <InputError message={errors.annee} />
                            </>
                        )}
                    </Form>
                )}
            </div>
        </div>
    );
}
