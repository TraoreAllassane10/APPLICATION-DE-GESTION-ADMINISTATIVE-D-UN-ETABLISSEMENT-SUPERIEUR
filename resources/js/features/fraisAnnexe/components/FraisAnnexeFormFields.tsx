import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import {
    AnneeOption,
    ErreursFormulaire,
} from '@/features/fraisAnnexe/types/fraisAnnexe.types';

interface FraisAnnexeFormFieldsProps {
    errors: ErreursFormulaire;
    annees: AnneeOption[];
    // Années ayant déjà des frais annexes : proposées mais désactivées
    anneesDejaConfigurees: number[];
    valeurs?: { annee_id?: number | null; montant?: number };
}

// Champs communs aux formulaires de création et de modification des frais annexes
export default function FraisAnnexeFormFields({
    errors,
    annees,
    anneesDejaConfigurees,
    valeurs,
}: FraisAnnexeFormFieldsProps) {
    return (
        <>
            <div className="grid gap-3">
                <Label htmlFor="annee_id">Année universitaire</Label>
                <NativeSelect
                    id="annee_id"
                    name="annee_id"
                    defaultValue={valeurs?.annee_id ?? ''}
                    required
                    aria-invalid={!!errors.annee_id}
                >
                    <NativeSelectOption value="" disabled>
                        Choisir une année
                    </NativeSelectOption>
                    {annees.map((annee) => {
                        const dejaConfiguree = anneesDejaConfigurees.includes(
                            annee.id,
                        );

                        return (
                            <NativeSelectOption
                                key={annee.id}
                                value={annee.id}
                                disabled={dejaConfiguree}
                            >
                                {annee.libelle}
                                {dejaConfiguree ? ' (déjà définis)' : ''}
                            </NativeSelectOption>
                        );
                    })}
                </NativeSelect>
                <InputError message={errors.annee_id} />
            </div>

            <div className="grid gap-3">
                <Label htmlFor="montant">Montant (FCFA)</Label>
                <Input
                    id="montant"
                    name="montant"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={1}
                    placeholder="Ex : 20 000"
                    defaultValue={valeurs?.montant}
                    required
                    aria-invalid={!!errors.montant}
                />
                <InputError message={errors.montant} />
            </div>

            <p className="text-sm text-muted-foreground">
                Ce montant s'ajoute à la scolarité des nouvelles inscriptions de
                l'année. Les inscriptions déjà enregistrées gardent leur
                montant.
            </p>
        </>
    );
}
