import NiveauController from '@/actions/App/Modules/Niveau/Controllers/NiveauController';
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
import NiveauCreateSheet from '@/features/niveau/components/NiveauCreateSheet';
import NiveauDeleteDialog from '@/features/niveau/components/NiveauDeleteDialog';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { niveau as niveauIndex } from '@/routes';
import {
    Annee,
    Auth,
    BreadcrumbItem,
    DataNiveau,
    FiliereData,
    Niveau,
} from '@/types';
import { fmt } from '@/utils/util';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ChevronDown,
    Edit,
    GraduationCap,
    Trash2,
    Users2Icon,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Niveau', href: niveauIndex().url },
];

interface NiveauProps {
    niveaux: Niveau;
    filieres: { data: FiliereData[] };
    auth: Auth;
    anneeActive: Annee | null;
    [key: string]: unknown;
}

// Classes communes des en-têtes et cellules du tableau
const enTete = 'h-auto px-6 py-3 text-xs text-secondary-foreground';
const cellule = 'px-6 py-3 text-sm';
const montant = 'text-right tabular-nums';

const Index = () => {
    const { niveaux, filieres, auth, anneeActive } =
        usePage<NiveauProps>().props;

    const [aSupprimer, setASupprimer] = useState<DataNiveau | null>(null);

    // Verifie si l'utilisateur est possède le rôle de l'administrateur
    const isAdmin = auth.user?.roles?.some(
        (role) => role.name == 'Administrateur',
    );

    // Niveau, Filière, Étudiants, Actions (+ 3 colonnes financières pour l'admin)
    const nombreColonnes = isAdmin ? 7 : 4;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Classes" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                {/* En-tête de page et bouton d'ajout */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                            Gestion des classes
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Gérez les niveaux et leurs filières
                            {anneeActive
                                ? ` pour l'année ${anneeActive.libelle}`
                                : ''}
                            .
                        </p>
                    </div>

                    <NiveauCreateSheet filieres={filieres.data} />
                </div>

                {/* Tableau des classes */}
                <Card
                    role="region"
                    aria-label="Liste des classes et niveaux"
                    className="gap-0 overflow-hidden rounded-lg py-0 shadow-sm"
                >
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted hover:bg-muted">
                                <TableHead className={enTete}>Niveau</TableHead>
                                <TableHead className={enTete}>
                                    Filière
                                </TableHead>
                                <TableHead className={cn(enTete, 'text-right')}>
                                    Étudiants
                                </TableHead>
                                {isAdmin && (
                                    <>
                                        <TableHead
                                            className={cn(enTete, 'text-right')}
                                        >
                                            Scolarité attendue
                                        </TableHead>
                                        <TableHead
                                            className={cn(enTete, 'text-right')}
                                        >
                                            Payé
                                        </TableHead>
                                        <TableHead
                                            className={cn(enTete, 'text-right')}
                                        >
                                            Reste
                                        </TableHead>
                                    </>
                                )}
                                <TableHead
                                    className={cn(
                                        enTete,
                                        'w-[80px] text-right',
                                    )}
                                >
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {niveaux.data.length === 0 ? (
                                <TableRow className="hover:bg-transparent">
                                    <TableCell
                                        colSpan={nombreColonnes}
                                        className="h-48 text-center"
                                    >
                                        <div className="flex flex-col items-center gap-3 text-muted-foreground">
                                            <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                                                <GraduationCap
                                                    className="size-6"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <p className="text-sm">
                                                Aucun niveau enregistré.
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                niveaux.data.map((niveau) => {
                                    const paye = niveau.montant_total_paye;
                                    const reste =
                                        niveau.scolarite_attendue - paye;

                                    return (
                                        <TableRow
                                            key={niveau.id}
                                            className="group hover:bg-background"
                                        >
                                            <TableCell className={cellule}>
                                                <div className="flex items-center gap-3">
                                                    <span
                                                        aria-hidden="true"
                                                        className="flex size-8 shrink-0 items-center justify-center rounded bg-primary/10 text-xs font-semibold text-primary"
                                                    >
                                                        {niveau.nom
                                                            .slice(0, 2)
                                                            .toUpperCase()}
                                                    </span>
                                                    <span className="font-medium text-foreground">
                                                        {niveau.nom}
                                                    </span>
                                                </div>
                                            </TableCell>

                                            <TableCell
                                                className={cn(
                                                    cellule,
                                                    'whitespace-normal text-muted-foreground',
                                                )}
                                            >
                                                {niveau.filiere.nom}
                                            </TableCell>

                                            <TableCell
                                                className={cn(
                                                    cellule,
                                                    montant,
                                                    'text-foreground',
                                                )}
                                            >
                                                {niveau.nombre_etudiant}
                                            </TableCell>

                                            {isAdmin && (
                                                <>
                                                    <TableCell
                                                        className={cn(
                                                            cellule,
                                                            montant,
                                                            niveau.scolarite_attendue >
                                                                0
                                                                ? 'text-foreground'
                                                                : 'text-muted-foreground',
                                                        )}
                                                    >
                                                        {fmt(
                                                            niveau.scolarite_attendue,
                                                        )}
                                                    </TableCell>

                                                    <TableCell
                                                        className={cn(
                                                            cellule,
                                                            montant,
                                                            paye > 0
                                                                ? 'text-emerald-800 dark:text-emerald-400'
                                                                : 'text-muted-foreground',
                                                        )}
                                                    >
                                                        {fmt(paye)}
                                                    </TableCell>

                                                    <TableCell
                                                        className={cn(
                                                            cellule,
                                                            montant,
                                                            reste > 0
                                                                ? 'text-destructive'
                                                                : 'text-muted-foreground',
                                                        )}
                                                    >
                                                        {fmt(reste)}
                                                    </TableCell>
                                                </>
                                            )}

                                            <TableCell
                                                className={cn(
                                                    cellule,
                                                    'text-right',
                                                )}
                                            >
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                                                        >
                                                            Actions{' '}
                                                            <ChevronDown className="h-3 w-3" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent
                                                        align="end"
                                                        className="w-48"
                                                    >
                                                        <DropdownMenuItem
                                                            asChild
                                                        >
                                                            <Link
                                                                href={
                                                                    NiveauController.edit(
                                                                        niveau.id,
                                                                    ).url
                                                                }
                                                                className="flex cursor-pointer items-center gap-2"
                                                            >
                                                                <Edit className="h-4 w-4" />{' '}
                                                                Modifier
                                                            </Link>
                                                        </DropdownMenuItem>

                                                        <DropdownMenuItem
                                                            asChild
                                                        >
                                                            <Link
                                                                href={
                                                                    NiveauController.listeDeClasse(
                                                                        niveau.id,
                                                                    ).url
                                                                }
                                                                className="flex cursor-pointer items-center gap-2"
                                                            >
                                                                <Users2Icon className="h-4 w-4" />{' '}
                                                                Liste de classe
                                                            </Link>
                                                        </DropdownMenuItem>

                                                        <DropdownMenuSeparator />

                                                        <DropdownMenuItem
                                                            onClick={() =>
                                                                setASupprimer(
                                                                    niveau,
                                                                )
                                                            }
                                                            className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                                                        >
                                                            <Trash2 className="h-4 w-4" />{' '}
                                                            Supprimer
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
                </Card>

                <NiveauDeleteDialog
                    niveau={aSupprimer}
                    onFermer={() => setASupprimer(null)}
                />
            </div>
        </AppLayout>
    );
};

export default Index;
