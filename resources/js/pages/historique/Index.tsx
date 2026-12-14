import ActionBadgeHistorique from '@/components/historique/ActionBadgeHistorique';
import StatCardsHistoriques from '@/components/historique/StatCardsHistoriques';
import PaginationLinks from '@/components/Pagination';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useInitials } from '@/hooks/use-initials';
import AppLayout from '@/layouts/app-layout';
import { Activite, BreadcrumbItem, Meta } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import dayjs from 'dayjs';
import {
    Activity,
    ChevronDown,
    Eye,
    History,
    PenLine,
    PlusCircle,
    Search,
    SlidersHorizontal,
    Trash2,
    X,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Historique', href: '/historique' },
];

interface ActionData {
    data: Activite[];
    meta: Meta;
    links: any;
}

interface ActionProps {
    activites: ActionData;
    [key: string]: unknown;
}

// ── Config actions ────────────────────────────────────────────────────────────

const actionConfig: Record<
    string,
    {
        icon: React.ComponentType<{ className?: string }>;
        className: string;
        dotClass: string;
    }
> = {
    Création: {
        icon: PlusCircle,
        className:
            'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
        dotClass: 'bg-emerald-600',
    },
    Modification: {
        icon: PenLine,
        className:
            'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
        dotClass: 'bg-amber-600',
    },
    Suppression: {
        icon: Trash2,
        className: 'bg-destructive/10 text-destructive',
        dotClass: 'bg-destructive',
    },
};

const getActionConfig = (action: string) =>
    actionConfig[action] ?? {
        icon: Activity,
        className:
            'bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
        dotClass: 'bg-blue-600',
    };

const thClass = 'h-auto px-6 py-3 text-xs text-secondary-foreground';
const tdClass = 'px-6 py-3 text-sm';

const Index = () => {
    const { activites } = usePage<ActionProps>().props;
    const getInitials = useInitials();

    const [search, setSearch] = useState('');
    const [filtreAction, setFiltreAction] = useState('all');
    const [filtreEntite, setFiltreEntite] = useState('all');
    const [filtreDate, setFiltreDate] = useState('');

    // Valeurs uniques pour les selects
    const entitesUniques = [
        ...new Set(activites.data.map((a) => a.entite_type).filter(Boolean)),
    ].sort();

    const filtered = activites.data.filter((a) => {
        const q = search.toLowerCase();
        const matchSearch =
            !q ||
            (a.user_name ?? '').toLowerCase().includes(q) ||
            a.entite_type?.toLowerCase().includes(q) ||
            (a.entite_id ?? '').toLowerCase().includes(q);

        const matchAction = filtreAction === 'all' || a.action === filtreAction;

        const matchEntite =
            filtreEntite === 'all' || a.entite_type === filtreEntite;

        const matchDate =
            !filtreDate ||
            new Date(a.created_at).toLocaleDateString('fr-CA') === filtreDate;

        return matchSearch && matchAction && matchEntite && matchDate;
    });

    const hasFilters =
        search ||
        filtreAction !== 'all' ||
        filtreEntite !== 'all' ||
        filtreDate;

    const reset = () => {
        setSearch('');
        setFiltreAction('all');
        setFiltreEntite('all');
        setFiltreDate('');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                {/* En-tête */}
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                        Historique des activités
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Consultez l'ensemble des actions effectuées sur le
                        système.
                    </p>
                </div>

                {/* Cartes de synthèse */}
                <StatCardsHistoriques activites={activites.data} />

                {/* Filtres */}
                <Card
                    aria-label="Filtres de recherche"
                    className="flex flex-row flex-wrap items-center justify-between gap-3 rounded-lg p-4 shadow-sm"
                >
                    <div className="relative min-w-64 flex-1">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <label htmlFor="recherche-activite" className="sr-only">
                            Rechercher une activité
                        </label>
                        <Input
                            id="recherche-activite"
                            type="search"
                            placeholder="Utilisateur, entité, identifiant…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Select
                            value={filtreAction}
                            onValueChange={setFiltreAction}
                        >
                            <SelectTrigger
                                className="w-[160px]"
                                aria-label="Filtrer par action"
                            >
                                <SelectValue placeholder="Action" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Toutes actions
                                </SelectItem>
                                {[
                                    'Création',
                                    'Modification',
                                    'Suppression',
                                ].map((a) => (
                                    <SelectItem key={a} value={a}>
                                        {a}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select
                            value={filtreEntite}
                            onValueChange={setFiltreEntite}
                        >
                            <SelectTrigger
                                className="w-[160px]"
                                aria-label="Filtrer par entité"
                            >
                                <SelectValue placeholder="Entité" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Toutes entités
                                </SelectItem>
                                {entitesUniques.map((e) => (
                                    <SelectItem key={e} value={e}>
                                        {e}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Input
                            type="date"
                            aria-label="Filtrer par date"
                            value={filtreDate}
                            onChange={(e) => setFiltreDate(e.target.value)}
                            className="w-40 tabular-nums"
                        />

                        {hasFilters && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={reset}
                                className="gap-1.5 text-muted-foreground"
                            >
                                <X className="size-3.5" /> Réinitialiser
                            </Button>
                        )}

                        <span className="inline-flex items-center gap-1 px-2 text-xs font-medium text-muted-foreground tabular-nums">
                            <SlidersHorizontal
                                className="size-4"
                                aria-hidden="true"
                            />
                            {filtered.length} résultat
                            {filtered.length !== 1 ? 's' : ''}
                        </span>
                    </div>
                </Card>

                {/* Journal des activités */}
                <Card
                    aria-label="Journal des activités"
                    className="gap-0 overflow-hidden rounded-lg py-0 shadow-sm"
                >
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted hover:bg-muted">
                                <TableHead className={thClass}>
                                    Utilisateur
                                </TableHead>
                                <TableHead className={thClass}>
                                    Action
                                </TableHead>
                                <TableHead className={thClass}>
                                    Entité
                                </TableHead>
                                <TableHead className={thClass}>
                                    Identifiant
                                </TableHead>
                                <TableHead className={thClass}>Date</TableHead>
                                <TableHead
                                    className={`${thClass} w-[110px] text-right`}
                                >
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.length === 0 ? (
                                <TableRow className="hover:bg-transparent">
                                    <TableCell
                                        colSpan={6}
                                        className="h-48 text-center"
                                    >
                                        <div className="flex flex-col items-center gap-3 text-muted-foreground">
                                            <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                                                <History
                                                    className="size-6"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <p className="text-sm">
                                                Aucune activité trouvée.
                                            </p>
                                            {hasFilters && (
                                                <Button
                                                    variant="link"
                                                    size="sm"
                                                    onClick={reset}
                                                >
                                                    Effacer les filtres
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filtered.map((activite) => {
                                    const date = dayjs(activite.created_at);
                                    const nom = activite.user_name ?? 'Système';
                                    return (
                                        <TableRow
                                            key={activite.id}
                                            className="group"
                                        >
                                            {/* Utilisateur */}
                                            <TableCell className={tdClass}>
                                                <div className="flex items-center gap-3">
                                                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                                                        {getInitials(nom)}
                                                    </span>
                                                    <span className="font-medium">
                                                        {nom}
                                                    </span>
                                                </div>
                                            </TableCell>

                                            {/* Action */}
                                            <TableCell className={tdClass}>
                                                <ActionBadgeHistorique
                                                    getActionConfig={
                                                        getActionConfig
                                                    }
                                                    action={activite.action}
                                                />
                                            </TableCell>

                                            {/* Entité */}
                                            <TableCell className={tdClass}>
                                                <span className="inline-flex items-center rounded border bg-muted px-2 py-1 text-xs font-medium text-secondary-foreground">
                                                    {activite.entite_type}
                                                </span>
                                            </TableCell>

                                            {/* Identifiant */}
                                            <TableCell className={tdClass}>
                                                {activite.entite_id ? (
                                                    <span className="inline-flex items-center rounded bg-muted px-2 py-1 font-mono text-xs text-secondary-foreground tabular-nums">
                                                        {activite.entite_id}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        —
                                                    </span>
                                                )}
                                            </TableCell>

                                            {/* Date */}
                                            <TableCell
                                                className={`${tdClass} text-muted-foreground tabular-nums`}
                                            >
                                                {date.format('DD/MM/YYYY')}
                                                <span className="mx-1.5">
                                                    ·
                                                </span>
                                                {date.format('HH:mm')}
                                            </TableCell>

                                            {/* Actions */}
                                            <TableCell
                                                className={`${tdClass} text-right`}
                                            >
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
                                                        >
                                                            Actions{' '}
                                                            <ChevronDown className="size-3" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent
                                                        align="end"
                                                        className="w-44"
                                                    >
                                                        <DropdownMenuItem
                                                            asChild
                                                        >
                                                            <Link
                                                                href={`/historiques/${activite.id}`}
                                                                className="flex cursor-pointer items-center gap-2"
                                                            >
                                                                <Eye className="size-4" />
                                                                Voir le détail
                                                            </Link>
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>

                    {activites.links && activites.links.length > 3 && (
                        <div className="border-t px-6 pb-3">
                            <PaginationLinks links={activites.links} />
                        </div>
                    )}
                </Card>
            </div>
        </AppLayout>
    );
};

export default Index;
