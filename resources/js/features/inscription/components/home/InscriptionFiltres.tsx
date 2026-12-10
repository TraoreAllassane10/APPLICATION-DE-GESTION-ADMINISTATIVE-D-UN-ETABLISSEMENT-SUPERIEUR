import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { DataNiveau } from '@/types';
import { Search, SlidersHorizontal, X } from 'lucide-react';

// Valeurs attendues par le backend (InscriptionRepository::all)
const STATUTS = [
    { value: 'Solde', label: 'Soldé' },
    { value: 'En cours', label: 'En cours' },
];

interface InscriptionFiltresProps {
    search: string;
    onChangeSearch: (value: string) => void;
    filtreNiveau: string;
    onChangeFiltreNiveau: (value: string) => void;
    niveaux: DataNiveau[];
    filtreStatut: string;
    onChangeFiltreStatut: (value: string) => void;
    hasFilters: boolean;
    onSearch: () => void;
    onReset: () => void;
    total_inscription: number;
}

const InscriptionFiltres = ({
    search,
    onChangeSearch,
    filtreNiveau,
    onChangeFiltreNiveau,
    niveaux,
    filtreStatut,
    onChangeFiltreStatut,
    hasFilters,
    onSearch,
    onReset,
    total_inscription,
}: InscriptionFiltresProps) => {
    return (
        <Card
            role="region"
            aria-label="Recherche et filtres"
            className="flex-row flex-wrap items-center gap-3 p-4 shadow-sm"
        >
            <form
                role="search"
                className="relative min-w-[220px] flex-1"
                onSubmit={(e) => {
                    e.preventDefault();
                    onSearch();
                }}
            >
                <Search
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                />
                <Label htmlFor="recherche-inscription" className="sr-only">
                    Rechercher un étudiant
                </Label>
                <Input
                    id="recherche-inscription"
                    type="search"
                    placeholder="Nom, prénom ou Identifiant permanent…"
                    value={search}
                    onChange={(e) => onChangeSearch(e.target.value)}
                    className="pl-9"
                />
            </form>

            <Label htmlFor="filtre-niveau" className="sr-only">
                Filtrer par niveau
            </Label>
            <Select value={filtreNiveau} onValueChange={onChangeFiltreNiveau}>
                <SelectTrigger id="filtre-niveau" className="w-[140px]">
                    <SelectValue placeholder="Niveau" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Tous niveaux</SelectItem>
                    {niveaux.map((n) => (
                        <SelectItem key={n.id} value={n.id.toString()}>
                            {n.nom}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Label htmlFor="filtre-statut" className="sr-only">
                Filtrer par statut financier
            </Label>
            <Select value={filtreStatut} onValueChange={onChangeFiltreStatut}>
                <SelectTrigger id="filtre-statut" className="w-[140px]">
                    <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Tous statuts</SelectItem>
                    {STATUTS.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                            {s.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {hasFilters && (
                <>
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onSearch}
                        className="gap-1.5 text-muted-foreground"
                    >
                        <Search className="size-4" aria-hidden="true" />
                        Rechercher
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onReset}
                        className="gap-1.5 text-muted-foreground"
                    >
                        <X className="size-4" aria-hidden="true" />
                        Réinitialiser
                    </Button>
                </>
            )}

            <span
                className="ml-auto inline-flex items-center gap-1 px-1 text-sm font-medium text-muted-foreground tabular-nums"
                aria-live="polite"
            >
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                {total_inscription} résultat
                {total_inscription > 1 ? 's' : ''}
            </span>
        </Card>
    );
};

export default InscriptionFiltres;
