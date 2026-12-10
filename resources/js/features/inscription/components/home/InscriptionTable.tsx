import PaginationLinks from '@/components/Pagination';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import Avatar from '@/features/etudiant/components/Avatar';
import {
    edit as inscriptionEdit,
    show as inscriptionShow,
} from '@/routes/inscriptions';
import { fmt } from '@/utils/util';
import { Link } from '@inertiajs/react';
import {
    ChevronDown,
    Edit,
    Folder,
    GraduationCap,
    Trash2,
    Wallet,
} from 'lucide-react';
import { Inscription } from '../../types/inscription.types';
import ProgressFinanciere from '../ProgressFinancier';

export interface InscriptionsPaginees {
    data: Inscription[];
    links: {
        active: boolean;
        label: string;
        url: string | null;
    }[];
    current_page: number;
    last_page: number;
    total: number;
}

interface InscriptionTableProps {
    /** Administrateur ou Comptable : colonnes financières et encaissement */
    voitFinances: boolean;
    inscriptions: InscriptionsPaginees;
    hasFilters: boolean;
    onReset: () => void;
    onChangeSelectedId: (id: number | null) => void;
    onPaiement: (inscription: Inscription) => void;
}

/** Reste à payer, calculé (montant_total − Σ paiements) */
export const resteAPayer = (ins: Inscription) =>
    Math.max(0, ins.montant_total - Number(ins.total_paiements ?? 0));

const InscriptionTable = ({
    voitFinances,
    inscriptions,
    hasFilters,
    onReset,
    onChangeSelectedId,
    onPaiement,
}: InscriptionTableProps) => {
    if (inscriptions.data.length === 0) {
        return (
            <Card className="items-center gap-2 py-14 text-center shadow-sm">
                <GraduationCap
                    className="size-10 text-muted-foreground/40"
                    aria-hidden="true"
                />
                <p className="font-medium">
                    {hasFilters
                        ? 'Aucune inscription ne correspond à ces critères'
                        : 'Aucune inscription enregistrée'}
                </p>
                <p className="text-sm text-muted-foreground">
                    {hasFilters
                        ? 'Modifiez la recherche ou les filtres.'
                        : 'Les inscriptions de l’année de travail apparaîtront ici.'}
                </p>
                {hasFilters && (
                    <Button variant="link" size="sm" onClick={onReset}>
                        Effacer les filtres
                    </Button>
                )}
            </Card>
        );
    }

    return (
        <Card
            role="region"
            aria-label="Liste des inscriptions"
            className="gap-0 overflow-hidden py-0 shadow-sm"
        >
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted/60 hover:bg-muted/60">
                        <TableHead className="px-5 py-3">Étudiant</TableHead>
                        <TableHead className="px-5 py-3">Niveau</TableHead>
                        <TableHead className="px-5 py-3">Type</TableHead>
                        {voitFinances && (
                            <>
                                <TableHead className="w-px px-3 py-3 text-right whitespace-nowrap">
                                    <abbr
                                        title="Taux de réduction"
                                        className="no-underline"
                                    >
                                        Réd. (%)
                                    </abbr>
                                </TableHead>
                                <TableHead className="w-px px-3 py-3 text-right whitespace-nowrap">
                                    <abbr
                                        title="Montant de réduction"
                                        className="no-underline"
                                    >
                                        Réd. (FCFA)
                                    </abbr>
                                </TableHead>
                                <TableHead className="px-5 py-3">
                                    Situation financière
                                </TableHead>
                            </>
                        )}
                        <TableHead className="w-px px-5 py-3">
                            <span className="sr-only">Actions</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {inscriptions.data.map((ins) => {
                        const nomComplet = `${ins.etudiant.nom} ${ins.etudiant.prenom}`;
                        const reste = resteAPayer(ins);

                        return (
                            <TableRow key={ins.id} className="group">
                                <TableCell className="px-5 py-3">
                                    <div className="flex items-center gap-3">
                                        <Avatar
                                            photo={ins.etudiant.photo as string}
                                            prenom={ins.etudiant.prenom}
                                            nom={ins.etudiant.nom}
                                            genre={ins.etudiant.genre}
                                        />
                                        <div className="flex min-w-0 flex-col">
                                            <span className="font-medium">
                                                {nomComplet}
                                            </span>
                                            <span className="text-xs text-muted-foreground tabular-nums">
                                                {ins.etudiant.ip}
                                                {ins.niveaux[0]?.filiere?.nom &&
                                                    ` · ${ins.niveaux[0].filiere.nom}`}
                                            </span>
                                        </div>
                                    </div>
                                </TableCell>

                                <TableCell className="px-5 py-3">
                                    <div className="flex flex-wrap gap-1">
                                        {ins.niveaux.map((niveau) => (
                                            <span
                                                key={niveau.id}
                                                className="inline-flex items-center rounded-full border bg-muted px-2.5 py-0.5 text-xs font-medium"
                                            >
                                                {niveau.nom}
                                            </span>
                                        ))}
                                    </div>
                                </TableCell>

                                <TableCell className="px-5 py-3 text-muted-foreground">
                                    {ins.type_inscription}
                                </TableCell>

                                {voitFinances && (
                                    <>
                                        <TableCell className="px-3 py-3 text-right whitespace-nowrap text-muted-foreground tabular-nums">
                                            {ins.taux_reduction > 0
                                                ? `${ins.taux_reduction} %`
                                                : '-'}
                                        </TableCell>
                                        <TableCell className="px-3 py-3 text-right whitespace-nowrap text-muted-foreground tabular-nums">
                                            {ins.montant_reduction
                                                ? fmt(ins.montant_reduction)
                                                : '-'}
                                        </TableCell>
                                        <TableCell className="px-5 py-3">
                                            <ProgressFinanciere
                                                paye={Number(
                                                    ins.total_paiements ?? 0,
                                                )}
                                                total={ins.montant_total}
                                            />
                                        </TableCell>
                                    </>
                                )}

                                <TableCell className="px-5 py-3 text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                aria-label={`Actions pour ${nomComplet}`}
                                                className="h-8 gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
                                            >
                                                Actions
                                                <ChevronDown
                                                    className="size-3"
                                                    aria-hidden="true"
                                                />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            align="end"
                                            className="w-56"
                                        >
                                            <DropdownMenuItem asChild>
                                                <Link
                                                    href={
                                                        inscriptionShow(ins.id)
                                                            .url
                                                    }
                                                    className="cursor-pointer gap-2"
                                                >
                                                    <Folder className="size-4" />
                                                    Dossier inscription
                                                </Link>
                                            </DropdownMenuItem>

                                            <DropdownMenuItem asChild>
                                                <Link
                                                    href={
                                                        inscriptionEdit(ins.id)
                                                            .url
                                                    }
                                                    className="cursor-pointer gap-2"
                                                >
                                                    <Edit className="size-4" />
                                                    Modifier
                                                </Link>
                                            </DropdownMenuItem>

                                            {voitFinances && reste > 0 && (
                                                <DropdownMenuItem
                                                    onSelect={() =>
                                                        onPaiement(ins)
                                                    }
                                                    className="cursor-pointer gap-2"
                                                >
                                                    <Wallet className="size-4" />
                                                    Enregistrer un paiement
                                                </DropdownMenuItem>
                                            )}

                                            <DropdownMenuSeparator />

                                            <DropdownMenuItem
                                                onSelect={() =>
                                                    onChangeSelectedId(ins.id)
                                                }
                                                className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                                            >
                                                <Trash2 className="size-4 text-destructive" />
                                                Supprimer
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>

            {inscriptions.last_page > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3">
                    <span className="text-sm text-muted-foreground tabular-nums">
                        Page {inscriptions.current_page} sur{' '}
                        {inscriptions.last_page}
                    </span>
                    <nav aria-label="Pagination des inscriptions">
                        <PaginationLinks links={inscriptions.links} />
                    </nav>
                </div>
            )}
        </Card>
    );
};

export default InscriptionTable;
