import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Enseignement } from '@/features/enseignement/types/enseignement.types';
import { DataNiveau, Periode } from '@/types';

interface MoyenneFilterSectionProps {
    niveaux: DataNiveau[];
    selectedClasseId: string;
    onSelectedClasseId: (value: string) => void;
    selectedEnseignementId: string;
    onSelectedEnseignementId: (value: string) => void;
    enseignements: Enseignement[];
    selectedPeriodeId: string;
    onSelectedPeriodeId: (value: string) => void;
    periodes: Periode[];
}

const MoyenneFilterSection = ({
    niveaux,
    enseignements,
    periodes,
    selectedClasseId,
    onSelectedClasseId,
    selectedEnseignementId,
    onSelectedEnseignementId,
    selectedPeriodeId,
    onSelectedPeriodeId,
}: MoyenneFilterSectionProps) => {
    return (
        <Card
            role="region"
            aria-label="Filtres des moyennes"
            className="gap-0 rounded-lg p-6 shadow-sm"
        >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {/* Classe */}
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="select-classe">Classe</Label>
                    <Select
                        value={selectedClasseId}
                        onValueChange={onSelectedClasseId}
                    >
                        <SelectTrigger id="select-classe" className="w-full">
                            <SelectValue placeholder="Choisir une classe" />
                        </SelectTrigger>
                        <SelectContent>
                            {niveaux.map((c) => (
                                <SelectItem key={c.id} value={String(c.id)}>
                                    {c.nom}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Enseignement */}
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="select-enseignement">Enseignement</Label>
                    <Select
                        value={selectedEnseignementId}
                        onValueChange={onSelectedEnseignementId}
                        disabled={enseignements.length === 0}
                    >
                        <SelectTrigger
                            id="select-enseignement"
                            className="w-full"
                        >
                            <SelectValue placeholder="Choisir un enseignement" />
                        </SelectTrigger>
                        <SelectContent>
                            {enseignements.map((ens) => (
                                <SelectItem key={ens.id} value={String(ens.id)}>
                                    {ens.cours.nom}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Période académique */}
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="select-periode">Période académique</Label>
                    <Select
                        value={selectedPeriodeId}
                        onValueChange={onSelectedPeriodeId}
                    >
                        <SelectTrigger id="select-periode" className="w-full">
                            <SelectValue placeholder="Choisir une période" />
                        </SelectTrigger>
                        <SelectContent>
                            {periodes.map((p) => (
                                <SelectItem key={p.id} value={String(p.id)}>
                                    {p.libelle}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
        </Card>
    );
};

export default MoyenneFilterSection;
