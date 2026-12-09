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
import { niveau as niveauIndex } from '@/routes';
import { Auth, BreadcrumbItem, DataNiveau, FiliereData, Niveau } from '@/types';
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
    [key: string]: unknown;
}

const Index = () => {
    const { niveaux, filieres, auth } = usePage<NiveauProps>().props;

    const [aSupprimer, setASupprimer] = useState<DataNiveau | null>(null);

    // Verifie si l'utilisateur est possède le rôle de l'administrateur
    const isAdmin = auth.user?.roles?.some(
        (role) => role.name == 'Administrateur',
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Classes" />
            <div className="space-y-5 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Gestion des classes
                        </h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            Gérez les niveaux et leurs filières.
                        </p>
                    </div>

                    <NiveauCreateSheet filieres={filieres.data} />
                </div>

                {/* Tableau */}
                <Card className="overflow-hidden shadow-sm">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/40 hover:bg-muted/40">
                                <TableHead>Niveau</TableHead>
                                <TableHead>Filière</TableHead>
                                <TableHead>Nombre d'etudiant</TableHead>
                                {isAdmin && (
                                    <>
                                        <TableHead>
                                            Scolarite attendue
                                        </TableHead>
                                        <TableHead>Payé</TableHead>
                                        <TableHead>Reste</TableHead>
                                    </>
                                )}
                                <TableHead className="w-[80px]" />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {niveaux.data.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={3}
                                        className="h-48 text-center"
                                    >
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <GraduationCap className="h-10 w-10 opacity-20" />
                                            <p className="text-sm">
                                                Aucun niveau enregistré.
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                niveaux.data.map((niveau) => (
                                    <TableRow key={niveau.id} className="group">
                                        <TableCell>
                                            <div className="flex items-center gap-2.5">
                                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                                                    {niveau.nom
                                                        .slice(0, 2)
                                                        .toUpperCase()}
                                                </div>
                                                <span className="text-sm font-medium">
                                                    {niveau.nom}
                                                </span>
                                            </div>
                                        </TableCell>

                                        <TableCell className="text-sm text-muted-foreground">
                                            {niveau.filiere.nom}
                                        </TableCell>

                                        <TableCell className="text-sm text-muted-foreground">
                                            {niveau.nombre_etudiant}
                                        </TableCell>

                                        {isAdmin && (
                                            <>
                                                <TableCell className="text-sm text-muted-foreground">
                                                    {fmt(
                                                        niveau.scolarite_attendue,
                                                    )}
                                                </TableCell>

                                                <TableCell className="text-sm text-muted-foreground">
                                                    {fmt(
                                                        niveau.montant_total_paye,
                                                    )}
                                                </TableCell>

                                                <TableCell className="text-sm text-muted-foreground">
                                                    {fmt(
                                                        niveau.scolarite_attendue -
                                                            niveau.montant_total_paye,
                                                    )}
                                                </TableCell>
                                            </>
                                        )}

                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 gap-1 opacity-0 transition-opacity group-hover:opacity-100"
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

                                                    <DropdownMenuItem asChild>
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
                                ))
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
