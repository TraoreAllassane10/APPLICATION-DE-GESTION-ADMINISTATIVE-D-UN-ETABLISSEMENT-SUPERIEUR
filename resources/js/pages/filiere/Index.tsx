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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Filières" />
            <div className="space-y-6 p-6">
                {/* Entête et bouton d'ajout */}
                <div className="my-2 flex place-items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">
                            Gestion des filières
                        </h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            Gérez les filières. ({filieres.data.length}{' '}
                            trouvées)
                        </p>
                    </div>

                    <FiliereCreateSheet />
                </div>

                <Card className="overflow-hidden shadow-sm">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/40 hover:bg-muted/40">
                                <TableHead>Libellé</TableHead>
                                <TableHead className="w-[80px]" />
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {filieres.data.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={2}
                                        className="h-48 text-center"
                                    >
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <GraduationCap className="h-10 w-10 opacity-20" />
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
                                        className="group"
                                    >
                                        <TableCell className="text-md font-medium">
                                            {filiere.nom}
                                        </TableCell>

                                        <TableCell>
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
