import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    ErreursFormulaire,
    InformationsFonction,
} from '@/features/professeur/types/professeur.types';
import ChampObligatoire from './ChampObligatoire';

interface ProfesseurFonctionFieldsProps {
    errors: ErreursFormulaire;
    valeurs?: Partial<InformationsFonction>;
}

// Champs de la fonction pour l'année de travail, communs à la création et à la modification
export default function ProfesseurFonctionFields({
    errors,
    valeurs,
}: ProfesseurFonctionFieldsProps) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
                <Label htmlFor="diplome">
                    Dernier diplôme <ChampObligatoire />
                </Label>
                <Input
                    id="diplome"
                    name="diplome"
                    defaultValue={valeurs?.diplome}
                    required
                    aria-invalid={!!errors.diplome}
                />
                <InputError message={errors.diplome} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="grade">
                    Grade <ChampObligatoire />
                </Label>
                <Input
                    id="grade"
                    name="grade"
                    type="number"
                    defaultValue={valeurs?.grade}
                    required
                    aria-invalid={!!errors.grade}
                />
                <InputError message={errors.grade} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="statut">
                    Statut <ChampObligatoire />
                </Label>
                <Input
                    id="statut"
                    name="statut"
                    type="number"
                    defaultValue={valeurs?.statut}
                    required
                    aria-invalid={!!errors.statut}
                />
                <InputError message={errors.statut} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="annee_prise_fonction">
                    Année de prise de fonction <ChampObligatoire />
                </Label>
                <Input
                    id="annee_prise_fonction"
                    name="annee_prise_fonction"
                    type="number"
                    defaultValue={
                        valeurs?.annee_prise_fonction ??
                        new Date().getFullYear()
                    }
                    required
                    aria-invalid={!!errors.annee_prise_fonction}
                />
                <InputError message={errors.annee_prise_fonction} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="formation_continue">Formation continue</Label>
                <Input
                    id="formation_continue"
                    name="formation_continue"
                    type="number"
                    defaultValue={valeurs?.formation_continue ?? ''}
                    aria-invalid={!!errors.formation_continue}
                />
                <InputError message={errors.formation_continue} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="nombre_heure_cours_prevue">
                    Heures de cours prévues / an
                </Label>
                <Input
                    id="nombre_heure_cours_prevue"
                    name="nombre_heure_cours_prevue"
                    type="number"
                    defaultValue={valeurs?.nombre_heure_cours_prevue ?? ''}
                    aria-invalid={!!errors.nombre_heure_cours_prevue}
                />
                <InputError message={errors.nombre_heure_cours_prevue} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="nombre_heure_cours_realise">
                    Heures de cours réalisées / an
                </Label>
                <Input
                    id="nombre_heure_cours_realise"
                    name="nombre_heure_cours_realise"
                    type="number"
                    defaultValue={valeurs?.nombre_heure_cours_realise ?? ''}
                    aria-invalid={!!errors.nombre_heure_cours_realise}
                />
                <InputError message={errors.nombre_heure_cours_realise} />
            </div>
        </div>
    );
}
