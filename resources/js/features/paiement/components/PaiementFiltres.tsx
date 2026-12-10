import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Sheet, X } from 'lucide-react';

interface PaiementFiltresProps {
    filtrePeriode: string;
    onChangeFiltrePeriode: (periode: string) => void;
    hasFilters: boolean;
    onReset: () => void;
    onExport: () => void;
}

const PaiementFiltres = ({
    filtrePeriode,
    onChangeFiltrePeriode,
    hasFilters,
    onReset,
    onExport,
}: PaiementFiltresProps) => {
    return (
        <Card
            role="region"
            aria-label="Filtres et export"
            className="flex-row flex-wrap items-center justify-between gap-4 p-4 shadow-sm"
        >
            <div className="flex flex-wrap items-center gap-3">
                <Label htmlFor="periode-filtre" className="sr-only">
                    Filtrer par période
                </Label>
                <Select
                    value={filtrePeriode}
                    onValueChange={onChangeFiltrePeriode}
                >
                    <SelectTrigger id="periode-filtre" className="min-w-44">
                        <SelectValue placeholder="Période" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Tout</SelectItem>
                        <SelectItem value="Hebdomadaire">
                            Hebdomadaire
                        </SelectItem>
                        <SelectItem value="Mensuel">Mensuel</SelectItem>
                    </SelectContent>
                </Select>

                {hasFilters && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onReset}
                        className="gap-1.5 text-muted-foreground"
                    >
                        <X className="size-3.5" aria-hidden="true" />
                        Réinitialiser
                    </Button>
                )}
            </div>

            <Button onClick={onExport} variant="outline" className="gap-2">
                <Sheet
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                />
                Exporter la liste des paiements
            </Button>
        </Card>
    );
};

export default PaiementFiltres;
