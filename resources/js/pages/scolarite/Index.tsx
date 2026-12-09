import ScolariteController from '@/actions/App/Modules/Scolarite/Controllers/ScolariteController';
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
import ScolariteCreateSheet from '@/features/scolarite/components/ScolariteCreateSheet';
import ScolariteDeleteDialog from '@/features/scolarite/components/ScolariteDeleteDialog';
import AppLayout from '@/layouts/app-layout';
import { scolarite as scolariteIndex } from '@/routes';
import {
    Annee,
    BreadcrumbItem,
    DataNiveau,
    Scolarite,
    TypeScolarite,
} from '@/types';
import { fmt } from '@/utils/util';
import { Head, Link } from '@inertiajs/react';
import { ChevronDown, Edit, GraduationCap, Trash2 } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Scolarité', href: scolariteIndex().url },
];

interface ScolariteProps {
    scolarites: Scolarite[];
    niveaux: DataNiveau[];
    annee: Annee;
    types: string[];
}

const typeConfig: Record<TypeScolarite, string> = {
    Affecté: 'bg-blue-50 text-blue-700 border border-blue-200',
    Naff: 'bg-rose-50 text-rose-700 border border-rose-200',
    Licence: 'bg-green-50 text-green-700 border border-green-200',
};

function typeBadge(type: TypeScolarite) {
    const className = typeConfig[type];
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}
        >
            {type}
        </span>
    );
}

const Index = ({ scolarites, niveaux, annee, types }: ScolariteProps) => {
    const [aSupprimer, setASupprimer] = useState<Scolarite | null>(null);

    return (
        <div>
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Scolarités" />
                <div className="space-y-5 p-6">
                    {/* Entete et le bouton d'ajout */}
                    <div className="my-2 flex place-items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold">
                                Gestion des scolarites
                            </h1>

                            <p className="mt-0.5 text-sm text-muted-foreground">
                                Gérez toutes les scolarités.
                            </p>
                        </div>

                        <ScolariteCreateSheet
                            annee={annee}
                            niveaux={niveaux}
                            types={types}
                        />
                    </div>

                    <Card className="overflow-hidden shadow-sm">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/40 hover:bg-muted/40">
                                    <TableHead>classe</TableHead>
                                    <TableHead>Montant</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead className="w-[80px]" />
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {scolarites.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={4}
                                            className="h-48 text-center"
                                        >
                                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                <GraduationCap className="h-10 w-10 opacity-20" />
                                                <p className="text-sm">
                                                    Aucune scolarité
                                                    enregistrée.
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    scolarites.map((scolarite) => (
                                        <TableRow
                                            key={scolarite.id}
                                            className="group"
                                        >
                                            <TableCell className="text-md">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                                                        {scolarite.niveau.nom
                                                            .slice(0, 2)
                                                            .toUpperCase()}
                                                    </div>
                                                    <span className="text-sm font-medium">
                                                        {scolarite.niveau.nom}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-md">
                                                {fmt(scolarite.montant)}
                                            </TableCell>
                                            <TableCell className="text-md">
                                                {typeBadge(scolarite.type)}
                                            </TableCell>

                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 gap-1 opacity-0 transition-opacity group-hover:opacity-100"
                                                        >
                                                            Actions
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
                                                                    ScolariteController.edit(
                                                                        scolarite.id,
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
                                                                    scolarite,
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

                    <ScolariteDeleteDialog
                        scolarite={aSupprimer}
                        onFermer={() => setASupprimer(null)}
                    />
                </div>
            </AppLayout>
        </div>
    );
};

export default Index;
