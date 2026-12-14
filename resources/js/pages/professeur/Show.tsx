import ProfesseurController from '@/actions/App/Modules/Professeur/Controllers/ProfesseurController';
import ModalConfirmationSuppression from '@/components/modals/ModalConfirmationSuppression';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import AddEnseignementModal from '@/features/enseignement/components/AddEnseignementModal';
import useEnseignement from '@/features/enseignement/hooks/useEnseignement';
import { Professeur } from '@/features/professeur/types/professeur.types';
import AppLayout from '@/layouts/app-layout';
import { professeur as professeurIndex } from '@/routes';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Award,
    Book,
    Calendar,
    Globe,
    GraduationCap,
    Hash,
    Mail,
    Pencil,
    Phone,
    PlusCircle,
    Presentation,
    Timer,
    Trash2,
    User,
    UserRound,
} from 'lucide-react';
import { ReactNode, useState } from 'react';

type IconeComposant = React.ComponentType<{ className?: string }>;

const IconeLigne = ({ icon: Icon }: { icon: IconeComposant }) => (
    <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-secondary-foreground">
        <Icon className="size-4" aria-hidden="true" />
    </div>
);

const InfoLigne = ({
    icon,
    label,
    value,
    numerique = false,
}: {
    icon: IconeComposant;
    label: string;
    value: string | number | null | undefined;
    numerique?: boolean;
}) => {
    if (value === null || value === undefined || value === '') return null;

    return (
        <div className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
            <IconeLigne icon={icon} />
            <div className="flex min-w-0 flex-col">
                <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                    {label}
                </dt>
                <dd
                    className={`text-sm break-words text-foreground ${numerique ? 'tabular-nums' : ''}`}
                >
                    {value}
                </dd>
            </div>
        </div>
    );
};

const SectionProfil = ({
    id,
    titre,
    action,
    children,
}: {
    id: string;
    titre: string;
    action?: ReactNode;
    children: ReactNode;
}) => (
    <Card
        role="region"
        aria-labelledby={id}
        className="flex flex-col gap-4 rounded-lg p-6 shadow-sm"
    >
        <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
                id={id}
                className="text-lg font-semibold text-chart-3 dark:text-foreground"
            >
                {titre}
            </h2>
            {action}
        </div>
        {children}
    </Card>
);

function Show() {
    const { professeur } = usePage<{ professeur: Professeur }>().props;
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [openAdd, setOpenAdd] = useState<boolean>(false);

    const { deleteEnseignement, loading } = useEnseignement();

    // Données de fonction de l'année de travail (absentes si non rattaché)
    const fonction = professeur.annee_academiques?.[0]?.pivot;
    const enseignements = professeur.enseignements ?? [];

    const handleDelete = async () => {
        if (selectedId) {
            await deleteEnseignement(selectedId);
            setSelectedId(null);
        }

        router.reload();
    };

    return (
        <AppLayout>
            <Head title="Profil de l'enseignant" />

            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                {/* Lien retour + en-tête */}
                <div className="flex flex-col gap-2">
                    <div>
                        <Link
                            href={professeurIndex()}
                            className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Retour aux enseignants
                        </Link>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                                Profil de l'enseignant
                            </h1>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Visualisez les informations de l'enseignant.
                            </p>
                        </div>
                        <Button asChild>
                            <Link
                                href={ProfesseurController.edit(professeur.id)}
                            >
                                <Pencil aria-hidden="true" />
                                Modifier l'enseignant
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Grille : Identité + Pédagogie à gauche, Fonction à droite */}
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
                    <div className="flex flex-col gap-6">
                        <SectionProfil id="titre-identite" titre="Identité">
                            <dl className="divide-y">
                                <InfoLigne
                                    icon={Hash}
                                    label="Matricule"
                                    value={professeur.matricule}
                                    numerique
                                />
                                <InfoLigne
                                    icon={User}
                                    label="Nom et prénom"
                                    value={professeur.nom_prenom}
                                />
                                <InfoLigne
                                    icon={UserRound}
                                    label="Sexe"
                                    value={professeur.sexe}
                                />
                                <InfoLigne
                                    icon={Calendar}
                                    label="Date de naissance"
                                    value={
                                        professeur.date_naissance
                                            ? new Date(
                                                  professeur.date_naissance,
                                              ).toLocaleDateString('fr-FR')
                                            : null
                                    }
                                    numerique
                                />
                                <InfoLigne
                                    icon={Mail}
                                    label="Email"
                                    value={professeur.email}
                                />
                                <InfoLigne
                                    icon={Globe}
                                    label="Pays"
                                    value={professeur.pays}
                                />
                                <InfoLigne
                                    icon={GraduationCap}
                                    label="Spécialité"
                                    value={professeur.specialite}
                                />
                                <InfoLigne
                                    icon={Phone}
                                    label="Téléphone"
                                    value={professeur.telephone}
                                    numerique
                                />
                            </dl>
                        </SectionProfil>

                        <SectionProfil
                            id="titre-pedagogie"
                            titre="Pédagogie"
                            action={
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setOpenAdd(true)}
                                >
                                    <PlusCircle aria-hidden="true" />
                                    Attribuer un cours
                                </Button>
                            }
                        >
                            {enseignements.length > 0 ? (
                                <ul className="divide-y">
                                    {enseignements.map((ens, index) => {
                                        const libelle = `${ens.cours.nom} : ${ens.niveaux
                                            .map((classe) => classe.nom)
                                            .join(', ')}`;

                                        return (
                                            <li
                                                key={ens.id}
                                                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                                            >
                                                <div className="flex min-w-0 items-center gap-4">
                                                    <IconeLigne
                                                        icon={Presentation}
                                                    />
                                                    <div className="flex min-w-0 flex-col">
                                                        <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase tabular-nums">
                                                            Enseignement n°
                                                            {index + 1}
                                                        </span>
                                                        <span className="text-sm break-words text-foreground">
                                                            {libelle}
                                                        </span>
                                                    </div>
                                                </div>
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    disabled={loading}
                                                    aria-label={`Retirer l'enseignement ${libelle}`}
                                                    onClick={() =>
                                                        setSelectedId(ens.id)
                                                    }
                                                    className="shrink-0 text-muted-foreground hover:border-destructive hover:bg-destructive/10 hover:text-destructive"
                                                >
                                                    <Trash2 aria-hidden="true" />
                                                </Button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            ) : (
                                <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
                                    <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                        <Presentation
                                            className="size-6"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Aucun cours n'est attribué à cet
                                        enseignant.
                                    </p>
                                </div>
                            )}
                        </SectionProfil>
                    </div>

                    <SectionProfil id="titre-fonction" titre="Fonction">
                        {fonction ? (
                            <dl className="divide-y">
                                <InfoLigne
                                    icon={GraduationCap}
                                    label="Dernier diplôme"
                                    value={fonction.diplome}
                                />
                                <InfoLigne
                                    icon={Award}
                                    label="Grade"
                                    value={fonction.grade}
                                    numerique
                                />
                                <InfoLigne
                                    icon={Hash}
                                    label="Statut"
                                    value={fonction.statut}
                                    numerique
                                />
                                <InfoLigne
                                    icon={Calendar}
                                    label="Année de prise de fonction"
                                    value={fonction.annee_prise_fonction}
                                    numerique
                                />
                                <InfoLigne
                                    icon={Book}
                                    label="Formation continue"
                                    value={fonction.formation_continue}
                                />
                                <InfoLigne
                                    icon={Timer}
                                    label="Heures de cours prévues"
                                    value={fonction.nombre_heure_cours_prevue}
                                    numerique
                                />
                                <InfoLigne
                                    icon={Timer}
                                    label="Heures de cours réalisées"
                                    value={fonction.nombre_heure_cours_realise}
                                    numerique
                                />
                            </dl>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                Aucune information de fonction pour l'année de
                                travail.
                            </p>
                        )}
                    </SectionProfil>
                </div>

                {openAdd && (
                    <AddEnseignementModal
                        professeurId={professeur.id}
                        onClose={() => setOpenAdd(false)}
                    />
                )}

                <ModalConfirmationSuppression
                    title="Supprimer un enseignement ?"
                    content="Cette action est irréversible. Les données liées à cet enseignement (évaluations, notes, assiduités) pourraient également être affectées."
                    selectedId={selectedId}
                    handleDelete={handleDelete}
                    setSelectedId={setSelectedId}
                />
            </div>
        </AppLayout>
    );
}

export default Show;
