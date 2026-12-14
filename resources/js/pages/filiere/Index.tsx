import FiliereController from '@/actions/App/Modules/Filiere/Controllers/FiliereController';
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
import FiliereCreateSheet from '@/features/filiere/components/FiliereCreateSheet';
import FiliereDeleteDialog from '@/features/filiere/components/FiliereDeleteDialog';
import { Filiere } from '@/features/filiere/types/filiere.types';
import AppLayout from '@/layouts/app-layout';
import { filiere as filiereIndex } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ChevronDown, Edit, GraduationCap, Trash2 } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Filières', href: filiereIndex().url },
];

interface IndexProps {
    filieres: { data: Filiere[] };
}

const Index = ({ filieres }: IndexProps) => {
    const [aSupprimer, setASupprimer] = useState<Filiere | null>(null);
    const total = filieres.data.length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Filières" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                {/* En-tête de page et bouton d'ajout */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                            Gestion des filières
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                            Gérez les filières. ({total}{' '}
                            {total > 1 ? 'trouvées' : 'trouvée'})
                        </p>
                    </div>

                    <FiliereCreateSheet />
                </div>

                {/* Tableau des filières */}
                <Card
                    role="region"
                    aria-label="Liste des filières"
                    className="gap-0 overflow-hidden rounded-lg py-0 shadow-sm"
                >
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted hover:bg-muted">
                                <TableHead className="h-auto px-6 py-3 text-xs text-secondary-foreground">
                                    Libellé
                                </TableHead>
                                <TableHead className="h-auto w-[80px] px-6 py-3" />
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {total === 0 ? (
                                <TableRow className="hover:bg-transparent">
                                    <TableCell
                                        colSpan={2}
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
                                                Aucune filière enregistrée.
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filieres.data.map((filiere) => (
                                    <TableRow
                                        key={filiere.id}
                                        className="group hover:bg-background"
                                    >
                                        <TableCell className="px-6 py-3 text-sm whitespace-normal text-foreground">
                                            {filiere.nom}
                                        </TableCell>

                                        <TableCell className="px-6 py-3">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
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
                                                    <DropdownMenuItem asChild>
                                                        <Link
                                                            href={
                                                                FiliereController.edit(
                                                                    filiere.id,
                                                                ).url
                                                            }
                                                            className="flex cursor-pointer items-center gap-2"
                                                        >
                                                            <Edit className="h-4 w-4" />{' '}
                                                            Modifier
                                                        </Link>
                                                    </DropdownMenuItem>

                                                    <DropdownMenuSeparator />

                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            setASupprimer(
                                                                filiere,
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
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>

                <FiliereDeleteDialog
                    filiere={aSupprimer}
                    onFermer={() => setASupprimer(null)}
                />
            </div>
        </AppLayout>
    );
};

export default Index;
