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
            <div className="space-y-6 p-6">
                {/* Entête et bouton d'ajout */}
                <div className="my-2 flex place-items-center justify-between">
                    <h1 className="text-2xl font-bold">
                        Gestion des utilisateurs
                    </h1>
                    <UtilisateurCreateSheet roles={roles} />
                </div>

                <UtilisateurTable
                    titre="Administration"
                    utilisateurs={autresUtilisateurs}
                    connecte={auth.user}
                    messageVide="Aucun utilisateur trouvé"
                    badgeClassName="bg-yellow-50 text-yellow-500"
                    onSupprimer={setASupprimer}
                />

                <UtilisateurTable
                    titre="Professeurs"
                    utilisateurs={professeurs}
                    connecte={auth.user}
                    messageVide="Aucun professeur trouvé"
                    badgeClassName="bg-blue-50 text-blue-500"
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
