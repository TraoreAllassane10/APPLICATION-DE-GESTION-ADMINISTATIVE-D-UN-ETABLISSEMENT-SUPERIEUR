import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import { PlusCircle } from 'lucide-react';

const HeaderSection = () => {
    const pathname = window.location.pathname;

    const link = pathname.startsWith('/professeur')
        ? '/professeur/evaluations/create'
        : '/evaluations/create';

    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                    Gestion des évaluations
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Planifiez, modifiez et saisissez les notes de vos
                    évaluations académiques.
                </p>
            </div>
            <Button asChild className="w-full gap-2 sm:w-auto">
                <Link href={link}>
                    <PlusCircle className="size-4" aria-hidden />
                    Nouvelle évaluation
                </Link>
            </Button>
        </div>
    );
};

export default HeaderSection;
