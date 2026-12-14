import UtilisateurCreateSheet from '@/features/utilisateur/components/UtilisateurCreateSheet';
import UtilisateurDeleteDialog from '@/features/utilisateur/components/UtilisateurDeleteDialog';
import UtilisateurTable from '@/features/utilisateur/components/UtilisateurTable';
import { Utilisateur } from '@/features/utilisateur/types/utilisateur.types';
import AppLayout from '@/layouts/app-layout';
import { utilisateur as utilisateurIndex } from '@/routes';
import { BreadcrumbItem, SharedData } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Utilisateurs', href: utilisateurIndex().url },
];

interface IndexProps {
    utilisateurs: Utilisateur[];
    roles: string[];
}

const estProfesseur = (user: Utilisateur) =>
    user.roles?.some((role) => role.name === 'Professeur') ?? false;

const Index = ({ utilisateurs, roles }: IndexProps) => {
    const { auth } = usePage<SharedData>().props;
    const [aSupprimer, setASupprimer] = useState<Utilisateur | null>(null);

    const professeurs = utilisateurs.filter(estProfesseur);
    const autresUtilisateurs = utilisateurs.filter(
        (user) => !estProfesseur(user),
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Utilisateurs" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 p-6 lg:p-8">
                {/* Entête et bouton d'ajout */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                            Gestion des utilisateurs
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Gérez les comptes d'accès et leurs rôles au sein de
                            l'établissement.
                        </p>
                    </div>
                    <UtilisateurCreateSheet roles={roles} />
                </div>

                <UtilisateurTable
                    titre="Administration"
                    utilisateurs={autresUtilisateurs}
                    connecte={auth.user}
                    messageVide="Aucun utilisateur trouvé"
                    onSupprimer={setASupprimer}
                />

                <UtilisateurTable
                    titre="Professeurs"
                    utilisateurs={professeurs}
                    connecte={auth.user}
                    messageVide="Aucun professeur trouvé"
                    onSupprimer={setASupprimer}
                />

                <UtilisateurDeleteDialog
                    utilisateur={aSupprimer}
                    onFermer={() => setASupprimer(null)}
                />
            </div>
        </AppLayout>
    );
};

export default Index;
