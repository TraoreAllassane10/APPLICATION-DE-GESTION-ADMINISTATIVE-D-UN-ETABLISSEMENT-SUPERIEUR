import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    AnneeEdition,
    ErreursFormulaire,
} from '@/features/annee/types/annee.types';

interface AnneeFormFieldsProps {
    errors: ErreursFormulaire;
    // Valeurs initiales (modification) ; absentes à la création
    valeurs?: Partial<Omit<AnneeEdition, 'id'>>;
}

// Champs communs aux formulaires de création et de modification d'une année
export default function AnneeFormFields({
    errors,
    valeurs,
}: AnneeFormFieldsProps) {
    return (
        <>
            <div className="grid gap-3">
                <Label htmlFor="libelle">Libellé</Label>
                <Input
                    id="libelle"
                    name="libelle"
                    placeholder="2025-2026"
                    defaultValue={valeurs?.libelle}
                    required
                />
                <InputError message={errors.libelle} />
            </div>

            <div className="grid gap-3">
                <Label htmlFor="date_debut">Date de début</Label>
                <Input
                    id="date_debut"
                    name="date_debut"
                    type="date"
                    defaultValue={valeurs?.date_debut}
                    required
                />
                <InputError message={errors.date_debut} />
            </div>

            <div className="grid gap-3">
                <Label htmlFor="date_fin">Date de fin</Label>
                <Input
                    id="date_fin"
                    name="date_fin"
                    type="date"
                    defaultValue={valeurs?.date_fin}
                    required
                />
                <InputError message={errors.date_fin} />
            </div>
        </>
    );
}
