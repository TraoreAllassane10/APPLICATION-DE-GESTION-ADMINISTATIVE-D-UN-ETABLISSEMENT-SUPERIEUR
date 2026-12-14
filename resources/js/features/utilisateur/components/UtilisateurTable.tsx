import { Card } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { raisonSuppressionImpossible } from '@/features/utilisateur/helpers/suppression';
import { Utilisateur } from '@/features/utilisateur/types/utilisateur.types';
import { Trash2, Users } from 'lucide-react';

interface UtilisateurTableProps {
    titre: string;
    utilisateurs: Utilisateur[];
    connecte: { id: number };
    messageVide: string;
    onSupprimer: (utilisateur: Utilisateur) => void;
}

const enTete = 'h-auto px-6 py-3 text-xs text-secondary-foreground';
const cellule = 'px-6 py-3 text-sm';

// Couleur du badge selon le rôle
const classeBadge = (role: string) => {
    if (role === 'Professeur') {
        return 'bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-300';
    }
    if (role === 'Administrateur') {
        return 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300';
    }
    return 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
};

// Initiales (deux premiers mots du nom)
const initiales = (nom?: string) =>
    (nom ?? '')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((mot) => mot[0]?.toUpperCase())
        .join('');

// Tableau des comptes (administration ou professeurs)
export default function UtilisateurTable({
    titre,
    utilisateurs,
    connecte,
    messageVide,
    onSupprimer,
}: UtilisateurTableProps) {
    return (
        <section
            aria-label={`Utilisateurs : ${titre}`}
            className="flex flex-col gap-4"
        >
            <h2 className="text-xl font-semibold tracking-tight text-chart-3 tabular-nums dark:text-foreground">
                {titre} ({utilisateurs.length})
            </h2>
            <Card className="gap-0 overflow-hidden rounded-lg py-0 shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted hover:bg-muted">
                            <TableHead className={enTete}>
                                Nom complet
                            </TableHead>
                            <TableHead className={enTete}>Email</TableHead>
                            <TableHead className={enTete}>Rôle</TableHead>
                            <TableHead
                                className={`${enTete} w-[100px] text-right`}
                            >
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {utilisateurs.length === 0 ? (
                            <TableRow className="hover:bg-transparent">
                                <TableCell
                                    colSpan={4}
                                    className="h-48 text-center"
                                >
                                    <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground">
                                        <span className="flex size-12 items-center justify-center rounded-full bg-muted">
                                            <Users
                                                className="size-6"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <p className="text-sm">{messageVide}</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            utilisateurs.map((user) => {
                                const raison = raisonSuppressionImpossible(
                                    user,
                                    connecte,
                                );

                                return (
                                    <TableRow key={user.id}>
                                        <TableCell className={cellule}>
                                            <div className="flex items-center gap-3">
                                                <span
                                                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-300"
                                                    aria-hidden="true"
                                                >
                                                    {initiales(user.name)}
                                                </span>
                                                <span className="font-medium text-foreground">
                                                    {user.name}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell
                                            className={`${cellule} text-muted-foreground`}
                                        >
                                            {user.email}
                                        </TableCell>
                                        <TableCell className={cellule}>
                                            <div className="flex flex-wrap gap-2">
                                                {user.roles?.map((role) => (
                                                    <span
                                                        key={role.name}
                                                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${classeBadge(role.name)}`}
                                                    >
                                                        {role.name}
                                                    </span>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell
                                            className={`${cellule} text-right`}
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onSupprimer(user)
                                                }
                                                disabled={raison !== null}
                                                title={
                                                    raison ??
                                                    `Supprimer ${user.name}`
                                                }
                                                aria-label={
                                                    raison ??
                                                    `Supprimer ${user.name}`
                                                }
                                                className="inline-flex size-8 cursor-pointer items-center justify-center rounded text-destructive hover:bg-destructive/10 disabled:cursor-not-allowed disabled:text-muted-foreground disabled:hover:bg-transparent"
                                            >
                                                <Trash2
                                                    className="size-[18px]"
                                                    aria-hidden="true"
                                                />
                                            </button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </Card>
        </section>
    );
}
