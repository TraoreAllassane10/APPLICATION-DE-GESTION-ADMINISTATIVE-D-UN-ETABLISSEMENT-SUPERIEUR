import { Button } from '@/components/ui/button';
import { dashboard, login } from '@/routes';
import { dashboard as dashboardProfesseur } from '@/routes/professeur';
import { SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

// Page rendue par bootstrap/app.php (hors local et testing) pour les erreurs 403, 404, 500 et 503
const titres: Record<number, string> = {
    503: 'Service indisponible',
    500: 'Erreur du serveur',
    404: 'Page introuvable',
    403: 'Accès refusé',
};

const descriptions: Record<number, string> = {
    503: 'Une maintenance est en cours. Merci de réessayer dans quelques instants.',
    500: "Une erreur inattendue s'est produite sur le serveur. Réessayez plus tard ou contactez l'administrateur.",
    404: "La page que vous cherchez n'existe pas ou a été déplacée.",
    403: "Vous n'avez pas les droits nécessaires pour accéder à cette page.",
};

export default function ErrorPage({ status }: { status: number }) {
    const { user } = usePage<SharedData>().props.auth ?? {};

    const titre = titres[status] ?? 'Erreur';
    const description = descriptions[status] ?? "Une erreur s'est produite.";

    // Retour adapté : tableau de bord du professeur, tableau de bord général, ou connexion
    const estProfesseur = user?.roles?.some(
        (role) => role.name === 'Professeur',
    );
    const retour = !user
        ? { url: login().url, libelle: 'Aller à la connexion' }
        : estProfesseur
          ? {
                url: dashboardProfesseur().url,
                libelle: 'Retour au tableau de bord',
            }
          : { url: dashboard().url, libelle: 'Retour au tableau de bord' };

    return (
        <>
            <Head title={`${status} : ${titre}`} />

            <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center">
                <p className="text-6xl font-bold text-muted-foreground">
                    {status}
                </p>
                <h1 className="text-2xl font-semibold">{titre}</h1>
                <p className="max-w-md text-muted-foreground">{description}</p>

                <div className="mt-2 flex flex-wrap justify-center gap-2">
                    <Button
                        variant="outline"
                        onClick={() => window.history.back()}
                    >
                        Page précédente
                    </Button>
                    <Button asChild>
                        <Link href={retour.url}>{retour.libelle}</Link>
                    </Button>
                </div>
            </main>
        </>
    );
}
