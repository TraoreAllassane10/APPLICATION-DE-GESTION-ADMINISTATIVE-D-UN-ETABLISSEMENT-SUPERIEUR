import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import {
    ErreursFormulaire,
    Professeur,
} from '@/features/professeur/types/professeur.types';
import ChampObligatoire from './ChampObligatoire';

interface ProfesseurIdentiteFieldsProps {
    errors: ErreursFormulaire;
    // Valeurs initiales (modification) ou fiche de l'enseignant existant (lecture seule)
    valeurs?: Partial<Professeur>;
    // Enseignant existant : identité affichée sans être envoyée (elle n'est pas ressaisie)
    lectureSeule?: boolean;
}

// Champs d'identité de l'enseignant, communs à la création et à la modification
export default function ProfesseurIdentiteFields({
    errors,
    valeurs,
    lectureSeule = false,
}: ProfesseurIdentiteFieldsProps) {
    // En lecture seule, les champs n'ont pas de « name » : ils ne partent pas avec le formulaire
    const nom = (champ: string) => (lectureSeule ? undefined : champ);

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
                <Label htmlFor="matricule">
                    Matricule <ChampObligatoire />
                </Label>
                <Input
                    id="matricule"
                    name={nom('matricule')}
                    defaultValue={valeurs?.matricule}
                    disabled={lectureSeule}
                    required={!lectureSeule}
                    aria-invalid={!!errors.matricule}
                />
                <InputError message={errors.matricule} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="nom_prenom">
                    Nom et prénom <ChampObligatoire />
                </Label>
                <Input
                    id="nom_prenom"
                    name={nom('nom_prenom')}
                    defaultValue={valeurs?.nom_prenom}
                    disabled={lectureSeule}
                    required={!lectureSeule}
                    aria-invalid={!!errors.nom_prenom}
                />
                <InputError message={errors.nom_prenom} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="sexe">
                    Sexe <ChampObligatoire />
                </Label>
                <NativeSelect
                    id="sexe"
                    name={nom('sexe')}
                    defaultValue={valeurs?.sexe ?? 'M'}
                    disabled={lectureSeule}
                    required={!lectureSeule}
                    aria-invalid={!!errors.sexe}
                >
                    <NativeSelectOption value="M">M</NativeSelectOption>
                    <NativeSelectOption value="F">F</NativeSelectOption>
                </NativeSelect>
                <InputError message={errors.sexe} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="date_naissance">
                    Date de naissance <ChampObligatoire />
                </Label>
                <Input
                    id="date_naissance"
                    type="date"
                    name={nom('date_naissance')}
                    defaultValue={valeurs?.date_naissance}
                    disabled={lectureSeule}
                    required={!lectureSeule}
                    aria-invalid={!!errors.date_naissance}
                />
                <InputError message={errors.date_naissance} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="pays">
                    Pays <ChampObligatoire />
                </Label>
                <Input
                    id="pays"
                    name={nom('pays')}
                    defaultValue={valeurs?.pays}
                    disabled={lectureSeule}
                    required={!lectureSeule}
                    aria-invalid={!!errors.pays}
                />
                <InputError message={errors.pays} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="specialite">
                    Spécialité <ChampObligatoire />
                </Label>
                <Input
                    id="specialite"
                    name={nom('specialite')}
                    defaultValue={valeurs?.specialite}
                    disabled={lectureSeule}
                    required={!lectureSeule}
                    aria-invalid={!!errors.specialite}
                />
                <InputError message={errors.specialite} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="telephone">Téléphone</Label>
                <Input
                    id="telephone"
                    type="tel"
                    name={nom('telephone')}
                    defaultValue={valeurs?.telephone ?? ''}
                    disabled={lectureSeule}
                    aria-invalid={!!errors.telephone}
                />
                <InputError message={errors.telephone} />
            </div>
        </div>
    );
}
