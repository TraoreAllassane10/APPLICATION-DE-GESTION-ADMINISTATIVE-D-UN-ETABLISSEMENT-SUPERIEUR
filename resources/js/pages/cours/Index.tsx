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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import useCours from '@/features/cours/hooks/useCours';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ChevronDown,
    Edit,
    GraduationCap,
    PlusCircle,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Cours',
        href: '/cours',
    },
];

interface Data {
    id: number;
    nom: string;
    type_enseignement: string;
}

interface Meta {
    current_page: number;
    from: number;
    last_page: number;
    links: {
        active: boolean;
        label: string;
        page: number;
        url: string;
    }[];
}

interface Cours {
    data: Data[];
    meta: Meta;
}

interface CoursProps {
    cours: Cours;
    types_enseignement: string[];
    [key: string]: unknown;
}

// Couleur du badge selon le type d'enseignement
const couleurType = (type: string) => {
    switch (type) {
        case 'Enseignement professionnel':
            return 'bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-300';
        case 'Conduite':
            return 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
        case 'Enseignement général':
            return 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
        default:
            return 'bg-muted text-muted-foreground';
    }
};

const Index = () => {
    const { cours, types_enseignement } = usePage<CoursProps>().props;
    const [nom, setNom] = useState('');
    const [type_enseignement, setTypeEnseignement] = useState('');

    const { createCours, deleteCours, loading } = useCours();

    // Enregistrement d'un cours
    const handleSubmit = async () => {
        // Verification des données
        if (nom == '' || type_enseignement == '') {
            toast.error('Veuillez remplir tous les champs!');
            return;
        }

        // Création d'un cours
        await createCours({ nom, type_enseignement });

        // Nettoyage de l'etat
        setNom('');
        setTypeEnseignement('');
    };

    // Suppression d'un cours
    const handleDelete = (id: number) => {
        if (id) deleteCours(id);
        router.visit('/cours');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                {/* En-tête et bouton d'ajout */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                            Gestion des cours
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                            Gérez les cours ({cours.data.length} cours trouvés).
                        </p>
                    </div>

                    <Sheet>
                        <SheetTrigger asChild>
                            <Button className="cursor-pointer">
                                <PlusCircle
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Ajouter un cours
                            </Button>
                        </SheetTrigger>
                        <SheetContent>
                            <SheetHeader>
                                <SheetTitle>Nouveau cours</SheetTitle>
                                <SheetDescription>
                                    Ajouter un nouveau cours
                                </SheetDescription>
                            </SheetHeader>
                            <div className="grid flex-1 auto-rows-min gap-6 px-4">
                                <div className="grid gap-3">
                                    <Label htmlFor="cours-nom">
                                        Nom du cours
                                    </Label>
                                    <Input
                                        id="cours-nom"
                                        value={nom}
                                        onChange={(e) => setNom(e.target.value)}
                                    />
                                </div>

                                <div className="grid gap-3">
                                    <Label htmlFor="cours-type">
                                        Type d'enseignement
                                    </Label>
                                    <NativeSelect
                                        id="cours-type"
                                        className="w-full"
                                        value={type_enseignement}
                                        onChange={(e) =>
                                            setTypeEnseignement(e.target.value)
                                        }
                                    >
                                        <NativeSelectOption value="" />
                                        {types_enseignement.map((type) => (
                                            <NativeSelectOption
                                                key={type}
                                                value={type}
                                            >
                                                {type}
                                            </NativeSelectOption>
                                        ))}
                                    </NativeSelect>
                                </div>
                            </div>
                            <SheetFooter>
                                <Button
                                    onClick={handleSubmit}
                                    disabled={loading}
                                >
                                    Enregistrer
                                </Button>
                                <SheetClose asChild>
                                    <Button variant="outline">Fermer</Button>
                                </SheetClose>
                            </SheetFooter>
                        </SheetContent>
                    </Sheet>
                </div>

                {/* Tableau des cours */}
                <Card
                    aria-label="Liste des cours"
                    className="gap-0 overflow-hidden rounded-lg py-0 shadow-sm"
                >
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted hover:bg-muted">
                                <TableHead className="h-auto px-6 py-3 text-xs text-secondary-foreground">
                                    Nom du cours
                                </TableHead>
                                <TableHead className="h-auto px-6 py-3 text-xs text-secondary-foreground">
                                    Type d'enseignement
                                </TableHead>
                                <TableHead className="h-auto px-6 py-3 text-right text-xs text-secondary-foreground">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {cours.data.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={3}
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
                                                Aucun cours enregistré.
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                cours.data.map((cours) => (
                                    <TableRow key={cours.id} className="group">
                                        <TableCell className="px-6 py-3 text-sm font-medium">
                                            {cours.nom}
                                        </TableCell>

                                        <TableCell className="px-6 py-3 text-sm">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${couleurType(cours.type_enseignement)}`}
                                            >
                                                {cours.type_enseignement}
                                            </span>
                                        </TableCell>

                                        <TableCell className="px-6 py-3 text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        aria-label={`Actions pour ${cours.nom}`}
                                                        className="h-8 gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
                                                    >
                                                        Actions{' '}
                                                        <ChevronDown
                                                            className="size-3"
                                                            aria-hidden="true"
                                                        />
                                                    </Button>
                                                </DropdownMenuTrigger>

                                                <DropdownMenuContent
                                                    align="end"
                                                    className="w-48"
                                                >
                                                    <DropdownMenuItem asChild>
                                                        <Link
                                                            href={`/cours/${cours.id}/edit`}
                                                            className="flex cursor-pointer items-center gap-2"
                                                        >
                                                            <Edit className="size-4" />{' '}
                                                            Modifier
                                                        </Link>
                                                    </DropdownMenuItem>

                                                    <DropdownMenuSeparator />

                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            handleDelete(
                                                                cours.id,
                                                            )
                                                        }
                                                        className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                                                    >
                                                        <Trash2 className="size-4" />{' '}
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

                    {cours.meta.links.length > 3 && (
                        <div className="border-t px-6 pb-3">
                            <PaginationLinks links={cours.meta.links} />
                        </div>
                    )}
                </Card>
            </div>
        </AppLayout>
    );
};

export default Index;
