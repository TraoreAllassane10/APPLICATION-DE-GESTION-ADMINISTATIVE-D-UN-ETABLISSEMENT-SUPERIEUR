import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import Avatar from '@/features/etudiant/components/Avatar';
import { Etudiant } from '@/features/etudiant/types/etudiant.types';
import AppLayout from '@/layouts/app-layout';
import { show as showEtudiant } from '@/routes/etudiants';
import { Auth, BreadcrumbItem, DataNiveau } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Folder, GraduationCap, Printer, Sheet } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Niveau',
        href: '/niveau',
    },
    {
        title: 'Liste de classe',
        href: '#',
    },
];

interface ListeEtudiantProps {
    liste: Etudiant[];
    niveau: DataNiveau;
    auth: Auth;
    [key: string]: unknown;
}

const ListeDeClasse = () => {
    const { liste, niveau, auth } = usePage<ListeEtudiantProps>().props;

    // Le dossier étudiant n'est accessible qu'à l'Administrateur et à la Secrétaire de scolarité
    // (même règle que le middleware des routes étudiants)
    const peutConsulterDossier =
        auth.user?.roles?.some((role) =>
            ['Administrateur', 'Secrétaire de scolarité'].includes(role.name),
        ) ?? false;

    const handleExportExcel = () => {
        window.location.href = `/niveau/${niveau.id}/liste-de-classe/export`
    };

    return (
        <div>
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="p-4">
                    {/* Entete et le bouton d'ajout */}
                    <div className="my-2 flex place-items-center justify-between">
                        <h1 className="text-2xl font-bold">
                            Liste de classe de {niveau.nom}{' '}
                            <span className="text-sm font-normal">
                                ({liste.length} etudiants)
                            </span>
                        </h1>

                        <div className="flex items-center gap-2 flex-wrap">
                            <a
                                href={`/niveau/${niveau.id}/liste-de-classe/imprimer`}
                                target="_blank"
                            >
                                <Button variant="outline" size="sm">
                                    <Printer className="text-red-500" />
                                    Telécharger la liste de classe
                                </Button>
                            </a>

                            <Button
                                onClick={handleExportExcel}
                                variant="outline"
                                size="sm"
                            >
                                <Sheet className="text-green-500" />
                                Exporter la liste sous Excel
                            </Button>
                        </div>
                    </div>

                    <Card className="overflow-hidden shadow-sm">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/40 hover:bg-muted/40">
                                    <TableHead>Etudiant</TableHead>
                                    <TableHead>Identifiant Permanent</TableHead>
                                    <TableHead>genre</TableHead>
                                    <TableHead>Date de naissance</TableHead>
                                    <TableHead>Lieu de naissance</TableHead>
                                    <TableHead className="w-[100px]" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {liste.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={7}
                                            className="h-48 text-center"
                                        >
                                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                <GraduationCap className="h-10 w-10 opacity-20" />
                                                <p className="text-sm">
                                                    Aucun etudiant trouvé.
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    liste.map((etudiant) => (
                                        <TableRow
                                            key={etudiant.ip}
                                            className="group"
                                        >
                                            <TableCell className="space-x-1">
                                                <div className="flex items-center gap-2">
                                                    <Avatar
                                                        photo={
                                                            etudiant.photo as string
                                                        }
                                                        nom={etudiant.nom}
                                                        prenom={etudiant.prenom}
                                                        genre={etudiant.genre}
                                                    />

                                                    <div className="font-medium">
                                                        {etudiant.nom}{' '}
                                                        {etudiant.prenom}
                                                    </div>
                                                </div>
                                            </TableCell>

                                            <TableCell>{etudiant.ip}</TableCell>

                                            <TableCell>
                                                {etudiant.genre}
                                            </TableCell>

                                            <TableCell>
                                                {etudiant.date_naissance}
                                            </TableCell>

                                            <TableCell>
                                                {etudiant.lieu_naissance}
                                            </TableCell>

                                            <TableCell>
                                                {peutConsulterDossier && (
                                                    <Link
                                                        href={showEtudiant(
                                                            etudiant.ip,
                                                        )}
                                                    >
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                        >
                                                            <Folder className="text-purple-500" />
                                                            Consulter son dossier
                                                        </Button>
                                                    </Link>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                </div>
            </AppLayout>
        </div>
    );
};

export default ListeDeClasse;
