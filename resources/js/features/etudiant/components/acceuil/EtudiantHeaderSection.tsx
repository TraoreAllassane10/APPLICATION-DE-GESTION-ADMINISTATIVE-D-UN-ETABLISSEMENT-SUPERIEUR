import { Button } from '@/components/ui/button';
import { create } from '@/routes/etudiants';
import { Link } from '@inertiajs/react';
import { UserPlus } from 'lucide-react';

function EtudiantHeaderSection() {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                    Gestion des étudiants
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Gérez le fichier des étudiants enregistrés
                </p>
            </div>
            <Button asChild className="gap-2">
                <Link href={create()}>
                    <UserPlus className="size-4" aria-hidden="true" />
                    Nouvel étudiant
                </Link>
            </Button>
        </div>
    );
}

export default EtudiantHeaderSection;
