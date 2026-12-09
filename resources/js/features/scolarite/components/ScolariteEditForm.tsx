import ScolariteController from '@/actions/App/Modules/Scolarite/Controllers/ScolariteController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Scolarite } from '@/types';
import { Form } from '@inertiajs/react';
import toast from 'react-hot-toast';

interface ScolariteEditFormProps {
    scolarite: Scolarite;
}

// Modification d'une scolarité : seul le montant est modifiable
export default function ScolariteEditForm({
    scolarite,
}: ScolariteEditFormProps) {
    return (
        <Form
            {...ScolariteController.update.form(scolarite.id)}
            onSuccess={() => toast.success('Scolarité modifiée avec succès !')}
            className="space-y-6"
        >
            {({ errors, processing }) => (
                <>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="scolarite-annee">
                                Année académique
                            </Label>
                            <Input
                                id="scolarite-annee"
                                value={scolarite.annee.libelle}
                                disabled
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="scolarite-type">
                                Type de scolarité
                            </Label>
                            <Input
                                id="scolarite-type"
                                value={scolarite.type}
                                disabled
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="scolarite-niveau">Niveau</Label>
                            <Input
                                id="scolarite-niveau"
                                value={scolarite.niveau.nom}
                                disabled
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="scolarite-montant">
                            Montant (FCFA)
                        </Label>
                        <Input
                            id="scolarite-montant"
                            name="montant"
                            type="number"
                            min={1}
                            step={1}
                            defaultValue={scolarite.montant}
                            required
                            aria-invalid={!!errors.montant}
                        />
                        <InputError message={errors.montant} />
                        <p className="text-xs text-muted-foreground">
                            Le nouveau montant ne s'applique qu'aux nouvelles
                            inscriptions : les inscriptions existantes
                            conservent leur montant.
                        </p>
                    </div>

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
