import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search, SlidersHorizontal, X } from 'lucide-react';

interface FiltreProfesseurProps {
    search: string;
    onChangeSearch: React.Dispatch<React.SetStateAction<string>>;
    hasFilters: string | boolean;
    onSearch: () => void;
    onReset: () => void;
    totalProfesseur: number;
}

const FiltreProfesseur = ({
    search,
    onChangeSearch,
    hasFilters,
    totalProfesseur,
    onSearch,
    onReset,
}: FiltreProfesseurProps) => {
    return (
        <Card
            role="search"
            aria-label="Recherche d'enseignants"
            className="rounded-lg p-4 shadow-sm"
        >
            <div className="flex flex-wrap items-center gap-4">
                <div className="relative min-w-[260px] flex-1">
                    <Search
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <Input
                        type="search"
                        aria-label="Rechercher un enseignant par nom ou matricule"
                        placeholder="Nom, Matricule..."
                        value={search}
                        onChange={(e) => onChangeSearch(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                onSearch();
                            }
                        }}
                        className="h-10 pl-9"
                    />
                </div>

                {hasFilters && (
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onSearch}
                            className="gap-1.5 text-muted-foreground"
                        >
                            <Search className="size-3.5" aria-hidden="true" />
                            Rechercher
                        </Button>

                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onReset}
                            className="gap-1.5 text-muted-foreground"
                        >
                            <X className="size-3.5" aria-hidden="true" />
                            Réinitialiser
                        </Button>
                    </div>
                )}

                <span className="inline-flex shrink-0 items-center gap-2 text-sm text-muted-foreground tabular-nums">
                    <SlidersHorizontal className="size-4" aria-hidden="true" />
                    {totalProfesseur} résultat
                    {totalProfesseur !== 1 ? 's' : ''}
                </span>
            </div>
        </Card>
    );
};

export default FiltreProfesseur;
