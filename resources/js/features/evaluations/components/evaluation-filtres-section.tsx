import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Enseignement } from '@/features/enseignement/types/enseignement.types';
import { Periode } from '@/types';
import { router, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Calendar,
    ClipboardPen,
    Search,
    SlidersHorizontal,
    X,
} from 'lucide-react';
import { useState } from 'react';
import useEvaluation from '../hooks/useEvaluation';
import useEvaluationProfesseur from '../hooks/useEvaluationProfesseur';

interface EvaluationFiltresSectionProps {
    enseignements: Enseignement[];
    periodes: Periode[];
    totalEvaluations: number;
}

interface FiltresProps {
    filters?: { enseignement?: string; periode?: string; saisie?: string };
    [key: string]: unknown;
}

const EvaluationFiltresSection = ({
    enseignements,
    periodes,
    totalEvaluations,
}: EvaluationFiltresSectionProps) => {
    // Les filtres renvoyés par le serveur restent sélectionnés après un rechargement
    const { filters } = usePage<FiltresProps>().props;

    const [filtreEnseignement, setFiltreEnseignement] = useState<string>(
        filters?.enseignement ?? 'all',
    );
    const [filtrePeriode, setFiltrePeriode] = useState<string>(
        filters?.periode ?? 'all',
    );

    const [filtreSaisie, setFiltreSaisie] = useState<string>(
        filters?.saisie ?? 'all',
    );

    const hasFilters =
        filtreEnseignement !== 'all' ||
        filtrePeriode !== 'all' ||
        filtreSaisie !== 'all';

    const { filterEvaluation } = useEvaluation();
    const { filterEvaluation: filterEvaluationProfesseur } =
        useEvaluationProfesseur();

    const pathname = window.location.pathname;

    const handleSearch = () => {
        if (pathname.startsWith('/professeur')) {
            filterEvaluationProfesseur(
                filtreEnseignement,
                filtrePeriode,
                filtreSaisie,
            );
            return;
        }

        filterEvaluation(filtreEnseignement, filtrePeriode, filtreSaisie);
    };

    const handleReset = () => {
        setFiltreEnseignement('all');
        setFiltrePeriode('all');
        setFiltreSaisie('all');

        if (pathname.startsWith('/professeur')) {
            router.visit('/professeur/evaluations');
            return;
        }

        router.visit('/evaluations');
    };

    return (
        <Card
            role="search"
            aria-label="Filtres des évaluations"
            className="rounded-lg p-4 shadow-sm"
        >
            <div className="flex flex-wrap items-center gap-3">
                <Select
                    value={filtreEnseignement}
                    onValueChange={setFiltreEnseignement}
                >
                    <SelectTrigger
                        id="filter-enseignement"
                        aria-label="Filtrer par enseignement"
                        className="w-full sm:w-[320px]"
                    >
                        <SelectValue placeholder="Tous les enseignements" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">
                            Tous les enseignements
                        </SelectItem>
                        {enseignements.map((ens) => (
                            <SelectItem key={ens.id} value={String(ens.id)}>
                                <div className="flex items-center gap-2">
                                    <BookOpen
                                        className="size-4 shrink-0 text-muted-foreground"
                                        aria-hidden
                                    />
                                    <span className="truncate">
                                        {ens.niveaux
                                            .map((n) => n.nom)
                                            .join(', ')}{' '}
                                        / {ens.cours.nom} -{' '}
                                        {ens.professeur?.nom_prenom}
                                    </span>
                                </div>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select value={filtrePeriode} onValueChange={setFiltrePeriode}>
                    <SelectTrigger
                        id="filter-periode"
                        aria-label="Filtrer par période académique"
                        className="w-full sm:w-[260px]"
                    >
                        <SelectValue placeholder="Toutes les périodes" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">
                            Toutes les périodes académiques
                        </SelectItem>
                        {periodes.map((periode) => (
                            <SelectItem
                                key={periode.id}
                                value={String(periode.id)}
                            >
                                <div className="flex items-center gap-2">
                                    <Calendar
                                        className="size-4 shrink-0 text-muted-foreground"
                                        aria-hidden
                                    />
                                    <span>{periode.libelle}</span>
                                </div>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select value={filtreSaisie} onValueChange={setFiltreSaisie}>
                    <SelectTrigger
                        id="filter-saisie"
                        aria-label="Filtrer par saisie des notes"
                        className="w-full sm:w-[220px]"
                    >
                        <SelectValue placeholder="Toutes les saisies" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Toutes les saisies</SelectItem>
                        <SelectItem value="incomplete">
                            <div className="flex items-center gap-2">
                                <ClipboardPen
                                    className="size-4 shrink-0 text-muted-foreground"
                                    aria-hidden
                                />
                                <span>Saisie incomplète</span>
                            </div>
                        </SelectItem>
                    </SelectContent>
                </Select>

                <div className="flex items-center gap-2">
                    <Button
                        variant="secondary"
                        onClick={handleSearch}
                        className="gap-2"
                    >
                        <Search className="size-4" aria-hidden />
                        Rechercher
                    </Button>

                    {hasFilters && (
                        <Button
                            variant="ghost"
                            onClick={handleReset}
                            className="gap-2 text-muted-foreground hover:text-foreground"
                        >
                            <X className="size-4" aria-hidden />
                            Réinitialiser
                        </Button>
                    )}
                </div>

                <div
                    className="ml-auto inline-flex shrink-0 items-center gap-2 text-sm text-muted-foreground tabular-nums"
                    aria-live="polite"
                >
                    <SlidersHorizontal className="size-4" aria-hidden />
                    {totalEvaluations} résultat
                    {totalEvaluations > 1 ? 's' : ''}
                </div>
            </div>
        </Card>
    );
};

export default EvaluationFiltresSection;
