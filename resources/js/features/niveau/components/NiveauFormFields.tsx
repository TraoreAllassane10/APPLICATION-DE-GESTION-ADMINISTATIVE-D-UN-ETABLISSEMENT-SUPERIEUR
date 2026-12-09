import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import { FiliereData } from '@/types';

interface NiveauFormFieldsProps {
    errors: Partial<Record<string, string>>;
    filieres: FiliereData[];
    valeurs?: { nom?: string; filiere_id?: number | string };
}

// Champs communs aux formulaires de création et de modification d'un niveau
export default function NiveauFormFields({
    errors,
    filieres,
    valeurs = {},
}: NiveauFormFieldsProps) {
    return (
        <>
            <div className="grid gap-3">
                <Label htmlFor="niveau-nom">Nom du niveau</Label>
                <Input
                    id="niveau-nom"
                    name="nom"
                    placeholder="Ex : IDA 1, IDA 2…"
                    defaultValue={valeurs.nom ?? ''}
                    required
                    aria-invalid={!!errors.nom}
                />
                <InputError message={errors.nom} />
            </div>

            <div className="grid gap-3">
                <Label htmlFor="niveau-filiere">Filière</Label>
                <NativeSelect
                    id="niveau-filiere"
                    name="filiere_id"
                    className="w-full"
                    defaultValue={
                        valeurs.filiere_id !== undefined
                            ? String(valeurs.filiere_id)
                            : ''
                    }
                    required
                    aria-invalid={!!errors.filiere_id}
                >
                    <NativeSelectOption value="" disabled>
                        Sélectionner une filière
                    </NativeSelectOption>
                    {filieres.map((filiere) => (
                        <NativeSelectOption
                            key={filiere.id}
                            value={String(filiere.id)}
                        >
                            {filiere.nom}
                        </NativeSelectOption>
                    ))}
                </NativeSelect>
                <InputError message={errors.filiere_id} />
            </div>
        </>
    );
}
