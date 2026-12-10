import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { certificatDeScolarite, edit, fiche } from '@/routes/etudiants';
import { Link } from '@inertiajs/react';
import { Calendar, Hash, Mail, Pencil, Printer } from 'lucide-react';
import { Etudiant } from '../../types/etudiant.types';
import StatutBadge from '../StatutBadge';

// Âge exact : on retire un an si l'anniversaire n'est pas encore passé
const calculerAge = (dateNaissance: string) => {
    const naissance = new Date(dateNaissance);
    const aujourdHui = new Date();
    let age = aujourdHui.getFullYear() - naissance.getFullYear();
    const moisDiff = aujourdHui.getMonth() - naissance.getMonth();
    if (
        moisDiff < 0 ||
        (moisDiff === 0 && aujourdHui.getDate() < naissance.getDate())
    ) {
        age--;
    }
    return age;
};

const EtudiantShowHeader = ({ etudiant }: { etudiant: Etudiant }) => {
    const nomComplet = `${etudiant.civilite} ${etudiant.nom} ${etudiant.prenom}`;
    const photo = typeof etudiant.photo === 'string' ? etudiant.photo : null;

    return (
        <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
            <div className="h-1 bg-primary" aria-hidden="true" />
            <div className="flex flex-wrap items-center justify-between gap-6 p-6">
                <div className="flex min-w-0 items-center gap-4">
                    {photo ? (
                        <img
                            src={`/storage/${photo}`}
                            alt={`Photo de ${nomComplet}`}
                            className="size-16 shrink-0 rounded-full border object-cover"
                        />
                    ) : (
                        <div
                            aria-hidden="true"
                            className={cn(
                                'flex size-16 shrink-0 items-center justify-center rounded-full text-xl font-bold',
                                etudiant.genre === 'Féminin'
                                    ? 'bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300'
                                    : 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
                            )}
                        >
                            {etudiant.nom?.[0]}
                            {etudiant.prenom?.[0]}
                        </div>
                    )}

                    <div className="flex min-w-0 flex-col gap-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                                {nomComplet}
                            </h1>
                            <StatutBadge statut={etudiant.statut} />
                            <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                                {etudiant.genre}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
                            <span className="inline-flex items-center gap-1.5 tabular-nums">
                                <Hash className="size-4" aria-hidden="true" />
                                <span className="sr-only">Identifiant :</span>
                                {etudiant.identifiant_permanent ?? etudiant.ip}
                            </span>
                            {etudiant.email && (
                                <span className="inline-flex items-center gap-1.5">
                                    <Mail
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    <span className="sr-only">Email :</span>
                                    {etudiant.email}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1.5 tabular-nums">
                                <Calendar
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                <span className="sr-only">Né(e) le :</span>
                                {new Date(
                                    etudiant.date_naissance,
                                ).toLocaleDateString('fr-FR')}{' '}
                                ({calculerAge(etudiant.date_naissance)} ans)
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <a
                            href={fiche(etudiant.ip).url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Printer aria-hidden="true" />
                            Fiche d'identification
                        </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                        <a
                            href={certificatDeScolarite(etudiant.ip).url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Printer aria-hidden="true" />
                            Certificat de scolarité
                        </a>
                    </Button>
                    <Button size="sm" asChild>
                        <Link href={edit(etudiant.ip)}>
                            <Pencil aria-hidden="true" />
                            Modifier
                        </Link>
                    </Button>
                </div>
            </div>
        </section>
    );
};

export default EtudiantShowHeader;
