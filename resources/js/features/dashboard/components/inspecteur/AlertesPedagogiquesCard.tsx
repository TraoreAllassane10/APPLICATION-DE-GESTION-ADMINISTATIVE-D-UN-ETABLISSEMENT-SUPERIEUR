import { Card } from '@/components/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { bulletins, enseignements, evaluations, periodes } from '@/routes';
import { create as evaluationsCreate } from '@/routes/evaluations';
import { create as notesCreate } from '@/routes/notes';
import type { RouteDefinition } from '@/wayfinder';
import { Link } from '@inertiajs/react';
import {
    BookOpen,
    CalendarRange,
    ChevronDown,
    ChevronRight,
    CircleCheck,
    ClipboardPen,
    FileText,
    Send,
} from 'lucide-react';
import type { ComponentType } from 'react';
import {
    AlertePedagogique,
    CleAlertePedagogique,
    ElementAlerte,
} from '../../types/dashboard.types';

interface AlertesPedagogiquesCardProps {
    alertes: AlertePedagogique[];
    /** Période affichée : transmise aux liens pour ouvrir les pages déjà filtrées */
    periodeId: number | null;
    /** Liens de chaque alerte (par défaut : ceux de l'inspecteur et de l'administrateur) */
    actions?: ActionsAlertes;
}

type Lien = RouteDefinition<'get'>;

export interface ActionAlerte {
    icone: ComponentType<{ className?: string }>;
    /** Libellé du lien de chaque élément */
    libelleAction?: string;
    lienElement?: (element: ElementAlerte, periode: number | null) => Lien;
    /** Liste complète (« Tout voir »), ou lien direct si l'alerte n'a pas d'élément */
    lienListe: (periode: number | null) => Lien;
}

export type ActionsAlertes = Partial<
    Record<CleAlertePedagogique, ActionAlerte>
>;

// Paramètres d'URL sans valeur vide (pas de « ?periode= » sans période)
export const parametres = (
    valeurs: Record<string, number | string | null>,
) => ({
    query: Object.fromEntries(
        Object.entries(valeurs).filter(([, valeur]) => valeur !== null),
    ) as Record<string, number | string>,
});

const ACTIONS_INSPECTEUR: ActionsAlertes = {
    periodes_manquantes: {
        icone: CalendarRange,
        lienListe: () => periodes(),
    },
    enseignements_sans_evaluation: {
        icone: BookOpen,
        libelleAction: 'Créer une évaluation',
        lienElement: (element, periode) =>
            evaluationsCreate(
                parametres({ enseignement: element.id, periode }),
            ),
        lienListe: () => enseignements(),
    },
    notes_incompletes: {
        icone: ClipboardPen,
        libelleAction: 'Voir les notes',
        lienElement: (element) => notesCreate(element.id),
        lienListe: (periode) =>
            evaluations(parametres({ periode, saisie: 'incomplete' })),
    },
    bulletins_non_generes: {
        icone: FileText,
        libelleAction: 'Ouvrir les bulletins',
        lienElement: (element, periode) =>
            bulletins(parametres({ classe: element.id, periode })),
        lienListe: (periode) => bulletins(parametres({ periode })),
    },
    bulletins_non_publies: {
        icone: Send,
        libelleAction: 'Ouvrir les bulletins',
        lienElement: (element, periode) =>
            bulletins(parametres({ classe: element.id, periode })),
        lienListe: (periode) => bulletins(parametres({ periode })),
    },
};

const IconeAlerte = ({
    icone: Icone,
}: {
    icone: ComponentType<{ className?: string }>;
}) => (
    <span
        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
        aria-hidden="true"
    >
        <Icone className="size-4" />
    </span>
);

const TexteAlerte = ({ alerte }: { alerte: AlertePedagogique }) => (
    <span className="flex-1 text-left text-sm">
        <span className="font-semibold tabular-nums">{alerte.nombre}</span>{' '}
        {alerte.message}
    </span>
);

const CLASSES_LIGNE =
    'flex w-full items-center gap-3 rounded-md py-3 hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

const AlerteDepliable = ({
    alerte,
    periodeId,
    action,
}: {
    alerte: AlertePedagogique;
    periodeId: number | null;
    action: ActionAlerte;
}) => {
    const lienElement = action.lienElement;
    const autres = alerte.totalElements - alerte.elements.length;

    // Sans élément à lister (périodes manquantes) : la ligne est un lien direct
    if (alerte.elements.length === 0 || !lienElement) {
        return (
            <Link href={action.lienListe(periodeId)} className={CLASSES_LIGNE}>
                <IconeAlerte icone={action.icone} />
                <TexteAlerte alerte={alerte} />
                <ChevronRight
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                />
            </Link>
        );
    }

    return (
        <Collapsible>
            <CollapsibleTrigger className={`group ${CLASSES_LIGNE}`}>
                <IconeAlerte icone={action.icone} />
                <TexteAlerte alerte={alerte} />
                <ChevronDown
                    className="size-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180"
                    aria-hidden="true"
                />
            </CollapsibleTrigger>

            <CollapsibleContent>
                <ul className="mb-3 ml-12 flex flex-col gap-1 border-l pl-3">
                    {alerte.elements.map((element) => (
                        <li key={element.id}>
                            <Link
                                href={lienElement(element, periodeId)}
                                className="flex items-center justify-between gap-3 rounded-md px-2 py-1.5 hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-medium">
                                        {element.libelle}
                                    </span>
                                    {element.detail && (
                                        <span className="block truncate text-xs text-muted-foreground">
                                            {element.detail}
                                        </span>
                                    )}
                                </span>
                                <span className="shrink-0 text-xs font-medium whitespace-nowrap text-primary">
                                    {action.libelleAction}
                                    <span className="sr-only">
                                        {' '}
                                        : {element.libelle}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
                    <li>
                        <Link
                            href={action.lienListe(periodeId)}
                            className="inline-block px-2 py-1.5 text-xs font-medium text-primary hover:underline"
                        >
                            {autres > 0
                                ? `Tout voir (${autres} autre${autres > 1 ? 's' : ''})`
                                : 'Tout voir'}
                        </Link>
                    </li>
                </ul>
            </CollapsibleContent>
        </Collapsible>
    );
};

const AlertesPedagogiquesCard = ({
    alertes,
    periodeId,
    actions = ACTIONS_INSPECTEUR,
}: AlertesPedagogiquesCardProps) => {
    // Une alerte sans lien prévu pour ce rôle n'est pas affichée
    const alertesAffichees = alertes.filter((alerte) => actions[alerte.cle]);

    return (
        <Card className="h-full gap-4 p-6 shadow-sm">
            <div>
                <h3 className="text-lg font-semibold text-foreground">
                    À traiter
                </h3>
                <p className="text-sm text-muted-foreground">
                    Actions en attente sur la période
                </p>
            </div>

            {alertesAffichees.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-6 text-center text-muted-foreground">
                    <CircleCheck
                        className="size-10 text-emerald-600 opacity-60"
                        aria-hidden="true"
                    />
                    <p className="text-sm">Aucune action en attente.</p>
                </div>
            ) : (
                <ul className="flex flex-col divide-y">
                    {alertesAffichees.map((alerte) => (
                        <li key={alerte.cle}>
                            <AlerteDepliable
                                alerte={alerte}
                                periodeId={periodeId}
                                action={actions[alerte.cle] as ActionAlerte}
                            />
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
};

export default AlertesPedagogiquesCard;
