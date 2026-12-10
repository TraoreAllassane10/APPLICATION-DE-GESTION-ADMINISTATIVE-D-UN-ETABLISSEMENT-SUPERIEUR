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
import { edit, show } from '@/routes/etudiants';
import { formatDate } from '@/utils/date';
import { Link } from '@inertiajs/react';
import {
    Folder,
    MoreHorizontal,
    Pencil,
    Trash2,
    UserSearch,
} from 'lucide-react';
import { EtudiantData } from '../../types/etudiant.types';
import Avatar from '../Avatar';
import StatutBadge from '../StatutBadge';

interface EtudiantTableauSectionProps {
    etudiants: EtudiantData;
    hasFilters: boolean;
    onRest: () => void;
    onChangeSelectedId: React.Dispatch<React.SetStateAction<string | null>>;
}

const nombre = new Intl.NumberFormat('fr-FR');

const EtudiantTableauSection = ({
    etudiants,
    hasFilters,
    onRest,
    onChangeSelectedId,
}: EtudiantTableauSectionProps) => {
    const { meta } = etudiants;

    if (etudiants.data.length === 0) {
        return (
            <Card className="items-center gap-4 p-10 text-center shadow-sm">
                <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <UserSearch className="size-6" aria-hidden="true" />
                </div>
                <div className="flex max-w-md flex-col gap-1">
                    <h2 className="text-lg font-semibold">
                        {hasFilters
                            ? 'Aucun étudiant ne correspond à vos critères'
                            : 'Aucun étudiant enregistré'}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {hasFilters
                            ? 'Modifiez votre recherche ou réinitialisez les filtres actifs pour afficher la liste complète.'
                            : 'Les étudiants enregistrés apparaîtront ici.'}
                    </p>
                </div>
                {hasFilters && (
                    <Button variant="outline" onClick={onRest}>
                        Effacer les filtres
                    </Button>
                )}
            </Card>
        );
    }

    return (
        <Card className="gap-0 overflow-hidden py-0 shadow-sm">
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted/60 hover:bg-muted/60">
                        <TableHead className="px-5 py-3">Étudiant</TableHead>
                        <TableHead className="px-5 py-3">
                            Date de naissance
                        </TableHead>
                        <TableHead className="px-5 py-3">
                            Lieu de naissance
                        </TableHead>
                        <TableHead className="px-5 py-3">Nationalité</TableHead>
                        <TableHead className="px-5 py-3">Statut</TableHead>
                        <TableHead className="px-5 py-3 text-right">
                            Actions
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {etudiants.data.map((e) => {
                        const nomComplet = `${e.nom} ${e.prenom}`;
                        return (
                            <TableRow key={e.ip}>
                                <TableCell className="px-5 py-3">
                                    <div className="flex items-center gap-3">
                                        <Avatar
                                            photo={e.photo as string}
                                            prenom={e.prenom}
                                            nom={e.nom}
                                            genre={e.genre}
                                        />
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold">
                                                {e.civilite} {nomComplet}
                                            </p>
                                            {e.identifiant_permanent ? (
                                                <p className="text-xs text-muted-foreground tabular-nums">
                                                    {e.identifiant_permanent}
                                                </p>
                                            ) : (
                                                <p className="text-xs font-medium text-destructive">
                                                    Identifiant permanent requis
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </TableCell>

                                <TableCell className="px-5 py-3 text-sm tabular-nums">
                                    {e.date_naissance
                                        ? formatDate(new Date(e.date_naissance))
                                        : '—'}
                                </TableCell>

                                <TableCell className="px-5 py-3 text-sm">
                                    {e.lieu_naissance || '—'}
                                </TableCell>

                                <TableCell className="px-5 py-3 text-sm">
                                    {e.nationnalite || '—'}
                                </TableCell>

                                <TableCell className="px-5 py-3">
                                    <StatutBadge statut={e.statut} />
                                </TableCell>

                                <TableCell className="px-5 py-3 text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-8 text-muted-foreground"
                                                aria-label={`Actions pour ${nomComplet}`}
                                            >
                                                <MoreHorizontal
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            align="end"
                                            className="w-44"
                                        >
                                            <DropdownMenuItem asChild>
                                                <Link
                                                    href={show(e.ip)}
                                                    className="flex cursor-pointer items-center gap-2"
                                                >
                                                    <Folder className="size-4" />
                                                    Dossier
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem asChild>
                                                <Link
                                                    href={edit(e.ip)}
                                                    className="flex cursor-pointer items-center gap-2"
                                                >
                                                    <Pencil className="size-4" />
                                                    Modifier
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                variant="destructive"
                                                onClick={() =>
                                                    onChangeSelectedId(e.ip)
                                                }
                                                className="flex cursor-pointer items-center gap-2"
                                            >
                                                <Trash2 className="size-4" />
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

            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3">
                <p className="text-sm text-muted-foreground tabular-nums">
                    {meta.total !== undefined && meta.to !== undefined
                        ? `Affichage de ${nombre.format(meta.from)} à ${nombre.format(meta.to)} sur ${nombre.format(meta.total)}`
                        : `${etudiants.data.length} étudiant${etudiants.data.length > 1 ? 's' : ''}`}
                </p>
                <PaginationLinks links={meta.links} />
            </div>
        </Card>
    );
};

export default EtudiantTableauSection;
