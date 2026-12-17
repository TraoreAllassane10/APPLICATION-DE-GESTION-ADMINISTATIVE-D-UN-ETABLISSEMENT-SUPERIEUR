import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Etudiant } from '@/features/etudiant/types/etudiant.types';
import { router } from '@inertiajs/react';
import { CheckCircle2, Search } from 'lucide-react';
import { useEffect, useState } from 'react';

// Colonnes renvoyées par la recherche serveur (InscriptionService::rechercherEtudiantsNonInscrits)
export type EtudiantRecherche = Pick<
    Etudiant,
    'ip' | 'identifiant_permanent' | 'nom' | 'prenom'
>;

const LONGUEUR_MIN = 2;
const RESULTATS_MAX = 15; // identique à InscriptionService::RESULTATS_MAX
const DELAI_MS = 300; // attente après la dernière frappe avant d'interroger le serveur

export default function StepEtudiant({
    etudiants,
    selected,
    onSelect,
}: {
    etudiants: EtudiantRecherche[];
    selected: EtudiantRecherche | null;
    onSelect: (e: EtudiantRecherche) => void;
}) {
    const [query, setQuery] = useState('');
    const [chargement, setChargement] = useState(false);
    // Texte de la dernière recherche reçue : permet de savoir si la liste affichée est à jour
    const [rechercheFaite, setRechercheFaite] = useState('');

    const recherche = query.trim();

    useEffect(() => {
        if (recherche.length < LONGUEUR_MIN) return;

        const minuteur = setTimeout(() => {
            // Rechargement partiel : seule la prop "etudiants" est recalculée côté serveur
            router.reload({
                only: ['etudiants'],
                data: { recherche },
                replace: true,
                onStart: () => setChargement(true),
                onSuccess: () => setRechercheFaite(recherche),
                onFinish: () => setChargement(false),
            });
        }, DELAI_MS);

        return () => clearTimeout(minuteur);
    }, [recherche]);

    const tropCourt = recherche.length < LONGUEUR_MIN;
    const enAttente = chargement || rechercheFaite !== recherche;

    let message: React.ReactNode = null;
    if (tropCourt) {
        message = `Tapez au moins ${LONGUEUR_MIN} caractères du nom, du prénom ou de l'identifiant de l'étudiant. Seuls les étudiants non encore inscrits sur l'année de travail apparaissent.`;
    } else if (enAttente) {
        message = (
            <span className="inline-flex items-center gap-2">
                <Spinner /> Recherche en cours…
            </span>
        );
    } else if (etudiants.length === 0) {
        message = `Aucun étudiant non inscrit ne correspond à « ${recherche} ».`;
    }

    return (
        <div className="space-y-4">
            <div className="relative">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    autoFocus
                    aria-label="Rechercher un étudiant"
                    placeholder="Rechercher par nom, prénom ou identifiant"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="pl-9"
                />
            </div>

            <div className="divide-y overflow-hidden rounded-lg border">
                {message ? (
                    <div
                        aria-live="polite"
                        className="p-8 text-center text-sm text-muted-foreground"
                    >
                        {message}
                    </div>
                ) : (
                    etudiants.map((etudiant) => {
                        const isSelected = selected?.ip === etudiant.ip;
                        return (
                            <button
                                key={etudiant.ip}
                                type="button"
                                onClick={() => onSelect(etudiant)}
                                className={`flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted/50 ${isSelected ? 'bg-primary/5 hover:bg-primary/5' : ''} `}
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'} `}
                                    >
                                        {etudiant.nom[0]}
                                        {etudiant.prenom[0]}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold">
                                            {etudiant.nom} {etudiant.prenom}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {etudiant.ip}
                                            {etudiant.identifiant_permanent &&
                                                ` · ${etudiant.identifiant_permanent}`}
                                        </p>
                                    </div>
                                </div>
                                {isSelected && (
                                    <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                                )}
                            </button>
                        );
                    })
                )}
            </div>

            {!message && etudiants.length >= RESULTATS_MAX && (
                <p className="text-xs text-muted-foreground">
                    Seuls les {RESULTATS_MAX} premiers résultats sont affichés :
                    précisez la recherche si l'étudiant n'apparaît pas.
                </p>
            )}

            {selected && (
                <Alert className="border-primary/30 bg-primary/5">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <AlertDescription className="text-sm">
                        <span className="font-semibold">
                            {selected.prenom} {selected.nom}
                        </span>{' '}
                    </AlertDescription>
                </Alert>
            )}
        </div>
    );
}
