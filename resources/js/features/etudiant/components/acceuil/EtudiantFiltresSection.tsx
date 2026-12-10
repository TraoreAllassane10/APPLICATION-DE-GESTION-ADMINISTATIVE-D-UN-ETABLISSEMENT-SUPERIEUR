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
import { cn } from '@/lib/utils';
import { Search, X } from 'lucide-react';

export type CleFiltre = 'search' | 'statut' | 'genre';

export interface FiltresEtudiant {
    search?: string;
    statut?: string;
    genre?: string;
}

interface EtudiantFiltresSectionProps {
    search: string;
    onChangeSearch: (valeur: string) => void;
    filtreStatut: string;
    onChangeFiltreStatut: (valeur: string) => void;
    filtreGenre: string;
    onChangeFiltreGenre: (valeur: string) => void;
    onSearch: () => void;
    reset: () => void;
    filtresAppliques: FiltresEtudiant;
    onRetirerFiltre: (cle: CleFiltre) => void;
}

const LIBELLES: Record<CleFiltre, string> = {
    search: 'Recherche',
    statut: 'Statut',
    genre: 'Genre',
};

const EtudiantFiltresSection = ({
    search,
    onChangeSearch,
    filtreStatut,
    onChangeFiltreStatut,
    filtreGenre,
    onChangeFiltreGenre,
    onSearch,
    reset,
    filtresAppliques,
    onRetirerFiltre,
}: EtudiantFiltresSectionProps) => {
    const actifs = (Object.keys(LIBELLES) as CleFiltre[])
        .map((cle) => ({ cle, valeur: filtresAppliques[cle] }))
        .filter(({ valeur }) => valeur && valeur !== 'all');

    return (
        <Card
            role="search"
            aria-label="Filtres de recherche"
            className="gap-4 p-5 shadow-sm"
        >
            <form
                className="grid grid-cols-1 items-end gap-4 md:grid-cols-12"
                onSubmit={(e) => {
                    e.preventDefault();
                    onSearch();
                }}
            >
                <div className="flex flex-col gap-1.5 md:col-span-5">
                    <Label htmlFor="etudiant-recherche">Recherche</Label>
                    <div className="relative">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <Input
                            id="etudiant-recherche"
                            type="search"
                            placeholder="Nom, identifiant permanent…"
                            value={search}
                            onChange={(e) => onChangeSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                    <Label htmlFor="etudiant-statut">Statut</Label>
                    <Select
                        value={filtreStatut}
                        onValueChange={onChangeFiltreStatut}
                    >
                        <SelectTrigger id="etudiant-statut" className="w-full">
                            <SelectValue placeholder="Statut" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous statuts</SelectItem>
                            <SelectItem value="Affecté">Affecté</SelectItem>
                            <SelectItem value="Naff">Naff</SelectItem>
                            <SelectItem value="Réaffecté">Réaffecté</SelectItem>
                            <SelectItem value="Transfert">Transfert</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                    <Label htmlFor="etudiant-genre">Genre</Label>
                    <Select
                        value={filtreGenre}
                        onValueChange={onChangeFiltreGenre}
                    >
                        <SelectTrigger id="etudiant-genre" className="w-full">
                            <SelectValue placeholder="Genre" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous genres</SelectItem>
                            <SelectItem value="Masculin">Masculin</SelectItem>
                            <SelectItem value="Féminin">Féminin</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center justify-end gap-2 md:col-span-3">
                    <Button type="button" variant="outline" onClick={reset}>
                        Réinitialiser
                    </Button>
                    <Button
                        type="submit"
                        className="bg-chart-3 text-white hover:bg-chart-3/90 dark:bg-chart-4 dark:hover:bg-chart-4/90"
                    >
                        Rechercher
                    </Button>
                </div>
            </form>

            {actifs.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                    <span className="text-sm font-medium text-muted-foreground">
                        Filtres actifs :
                    </span>
                    {actifs.map(({ cle, valeur }) => {
                        const texte = `${LIBELLES[cle]} : ${valeur}`;
                        return (
                            <span
                                key={cle}
                                className={cn(
                                    'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium',
                                    cle === 'statut'
                                        ? 'bg-blue-50 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300'
                                        : 'bg-muted text-foreground',
                                )}
                            >
                                {texte}
                                <button
                                    type="button"
                                    onClick={() => onRetirerFiltre(cle)}
                                    aria-label={`Retirer le filtre ${texte}`}
                                    className="inline-flex items-center justify-center rounded-full hover:opacity-75 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                >
                                    <X
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                </button>
                            </span>
                        );
                    })}
                </div>
            )}
        </Card>
    );
};

export default EtudiantFiltresSection;
