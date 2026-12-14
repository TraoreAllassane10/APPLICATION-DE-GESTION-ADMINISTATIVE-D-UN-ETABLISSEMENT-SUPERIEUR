import NiveauController from '@/actions/App/Modules/Niveau/Controllers/NiveauController';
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
import { niveau as niveauIndex } from '@/routes';
import { show as showEtudiant } from '@/routes/etudiants';
import { Auth, BreadcrumbItem, DataNiveau } from '@/types';
import { formatDate } from '@/utils/date';
import { Head, Link, usePage } from '@inertiajs/react';
import { FolderOpen, GraduationCap, Printer, Sheet } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Niveau',
        href: niveauIndex().url,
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
    const peutConsulterDossier =
        auth.user?.roles?.some((role) =>
            ['Administrateur', 'Secrétaire de scolarité'].includes(role.name),
        ) ?? false;

    const nombreColonnes = peutConsulterDossier ? 6 : 5;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Liste de classe ${niveau.nom}`} />

            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                {/* En-tête de page */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-baseline gap-3">
                        <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                            Liste de classe de {niveau.nom}
                        </h1>
                        <span className="text-sm text-muted-foreground tabular-nums">
                            ({liste.length}{' '}
                            {liste.length > 1 ? 'étudiants' : 'étudiant'})
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" asChild>
                            <a
                                href={
                                    NiveauController.downloadListeDeClase(
                                        niveau.id,
                                    ).url
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Printer className="text-primary" />
                                Télécharger la liste de classe
                            </a>
                        </Button>

                        <Button variant="outline" asChild>
                            <a
                                href={
                                    NiveauController.exportListeDeClasseExcel(
                                        niveau.id,
                                    ).url
                                }
                            >
                                <Sheet className="text-green-700 dark:text-green-500" />
                                Exporter la liste sous Excel
                            </a>
                        </Button>
                    </div>
                </div>

                {/* Tableau des étudiants de la classe */}
                <Card
                    role="region"
                    aria-label={`Étudiants inscrits en ${niveau.nom}`}
                    className="gap-0 overflow-hidden rounded-lg py-0 shadow-sm"
                >
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted hover:bg-muted">
                                <TableHead className="h-auto px-6 py-3 text-xs text-secondary-foreground">
                                    Étudiant
                                </TableHead>
                                <TableHead className="h-auto px-6 py-3 text-xs text-secondary-foreground">
                                    Identifiant permanent
                                </TableHead>
                                <TableHead className="h-auto px-6 py-3 text-xs text-secondary-foreground">
                                    Genre
                                </TableHead>
                                <TableHead className="h-auto px-6 py-3 text-xs text-secondary-foreground">
                                    Date de naissance
                                </TableHead>
                                <TableHead className="h-auto px-6 py-3 text-xs text-secondary-foreground">
                                    Lieu de naissance
                                </TableHead>
                                {peutConsulterDossier && (
                                    <TableHead className="h-auto px-6 py-3 text-right text-xs text-secondary-foreground">
                                        Dossier
                                    </TableHead>
                                )}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {liste.length === 0 ? (
                                <TableRow className="hover:bg-transparent">
                                    <TableCell
                                        colSpan={nombreColonnes}
                                        className="h-48 text-center"
                                    >
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <GraduationCap
                                                className="h-10 w-10 opacity-20"
                                                aria-hidden="true"
                                            />
                                            <p className="text-sm">
                                                Aucun étudiant inscrit dans
                                                cette classe.
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                liste.map((etudiant) => (
                                    <TableRow
                                        key={etudiant.ip}
                                        className="hover:bg-background"
                                    >
                                        <TableCell className="px-6 py-3">
                                            <div className="flex items-center gap-3">
                                                <Avatar
                                                    photo={
                                                        etudiant.photo as string
                                                    }
                                                    nom={etudiant.nom}
                                                    prenom={etudiant.prenom}
                                                    genre={etudiant.genre}
                                                />
                                                <span className="font-medium">
                                                    {etudiant.nom}{' '}
                                                    {etudiant.prenom}
                                                </span>
                                            </div>
                                        </TableCell>

                                        <TableCell className="px-6 py-3 text-muted-foreground tabular-nums">
                                            {etudiant.ip}
                                        </TableCell>

                                        <TableCell className="px-6 py-3 text-muted-foreground">
                                            {etudiant.genre}
                                        </TableCell>

                                        <TableCell className="px-6 py-3 text-muted-foreground tabular-nums">
                                            {etudiant.date_naissance
                                                ? formatDate(
                                                      new Date(
                                                          etudiant.date_naissance,
                                                      ),
                                                  )
                                                : '—'}
                                        </TableCell>

                                        <TableCell className="px-6 py-3 text-muted-foreground">
                                            {etudiant.lieu_naissance}
                                        </TableCell>

                                        {peutConsulterDossier && (
                                            <TableCell className="px-6 py-3 text-right">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={showEtudiant(
                                                            etudiant.ip,
                                                        )}
                                                    >
                                                        <FolderOpen className="text-muted-foreground" />
                                                        Consulter son dossier
                                                    </Link>
                                                </Button>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>
            </div>
        </AppLayout>
    );
};

export default ListeDeClasse;
