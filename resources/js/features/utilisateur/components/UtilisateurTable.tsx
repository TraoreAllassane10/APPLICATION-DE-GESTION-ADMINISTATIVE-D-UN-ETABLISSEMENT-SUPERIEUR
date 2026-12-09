import { Card, CardContent } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import Avatar from '@/features/etudiant/components/Avatar';
import { raisonSuppressionImpossible } from '@/features/utilisateur/helpers/suppression';
import { Utilisateur } from '@/features/utilisateur/types/utilisateur.types';
import { Trash } from 'lucide-react';

interface UtilisateurTableProps {
    titre: string;
    utilisateurs: Utilisateur[];
    connecte: { id: number };
    messageVide: string;
    badgeClassName: string;
    onSupprimer: (utilisateur: Utilisateur) => void;
}

// Tableau des comptes (administration ou professeurs)
export default function UtilisateurTable({
    titre,
    utilisateurs,
    connecte,
    messageVide,
    badgeClassName,
    onSupprimer,
}: UtilisateurTableProps) {
    return (
        <div className="space-y-3">
            <h2 className="text-lg font-semibold tracking-tight">
                {titre} ({utilisateurs.length})
            </h2>
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted">
                                <TableHead>Nom complet</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Rôle</TableHead>
                                <TableHead className="w-20">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {utilisateurs.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={4}
                                        className="py-6 text-center text-muted-foreground"
                                    >
                                        {messageVide}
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
                                            <TableCell className="flex place-items-center gap-2">
                                                <Avatar
                                                    nom={
                                                        user.name?.split(
                                                            ' ',
                                                        )[0] ?? ''
                                                    }
                                                    prenom={
                                                        user.name?.split(
                                                            ' ',
                                                        )[1] ?? ''
                                                    }
                                                    genre="Masculin"
                                                />
                                                {user.name}
                                            </TableCell>
                                            <TableCell>{user.email}</TableCell>
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    {user.roles?.map((role) => (
                                                        <span
                                                            key={role.name}
                                                            className={`rounded-full px-2 py-0.5 font-medium ${badgeClassName}`}
                                                        >
                                                            {role.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            </TableCell>
                                            <TableCell>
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
                                                    className="cursor-pointer text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:text-muted-foreground"
                                                >
                                                    <Trash size={20} />
                                                </button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
