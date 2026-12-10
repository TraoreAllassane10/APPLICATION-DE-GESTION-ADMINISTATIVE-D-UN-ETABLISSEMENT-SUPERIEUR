import { Button } from '@/components/ui/button';
import { create as inscriptionCreate } from '@/routes/inscriptions';
import { Link } from '@inertiajs/react';
import { PlusCircle } from 'lucide-react';

const InscriptionHeader = ({
    total_inscription_annee,
}: {
    total_inscription_annee: number;
}) => {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                    Gestion des inscriptions
                </h1>
                <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                    Gérez les inscriptions des étudiants (
                    {total_inscription_annee} inscrit
                    {total_inscription_annee > 1 ? 's' : ''}).
                </p>
            </div>
            <Button asChild className="gap-2">
                <Link href={inscriptionCreate().url}>
                    <PlusCircle className="size-4" aria-hidden="true" />
                    Nouvelle inscription
                </Link>
            </Button>
        </div>
    );
};

export default InscriptionHeader;
