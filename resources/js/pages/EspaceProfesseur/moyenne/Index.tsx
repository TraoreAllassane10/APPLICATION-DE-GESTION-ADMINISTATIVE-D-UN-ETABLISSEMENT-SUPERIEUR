import useEnseignement from '@/features/enseignement/hooks/useEnseignement';
import { Enseignement } from '@/features/enseignement/types/enseignement.types';
import MoyenneFilterSection from '@/features/moyenne/components/MoyenneFilterSection';
import MoyenneHeaderSection from '@/features/moyenne/components/MoyenneHeaderSection';
import MoyenneTableauSection from '@/features/moyenne/components/MoyenneTableauSection';
import useProfesseurMoyenne from '@/features/moyenne/hooks/useProfesseurMoyenne';
import { Moyenne } from '@/features/moyenne/types/moyennes.types';
import AppLayout from '@/layouts/app-layout';
import { moyennes as moyennesRoute } from '@/routes/professeur';
import { Auth, BreadcrumbItem, DataNiveau, Periode } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { BookOpen, Loader } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Notes & Moyennes', href: moyennesRoute().url },
];

interface MoyenneProps {
    niveaux: DataNiveau[];
    periodes: Periode[];
    /** Présélection venue de l'URL (?classe&enseignement&periode), déjà vérifiée par le serveur */
    filtres?: {
        classe: number | null;
        enseignement: number | null;
        periode: number | null;
    };
    auth: Auth;
    [key: string]: unknown;
}

const enTexte = (valeur: number | null | undefined) =>
    valeur ? String(valeur) : '';

export default function Index() {
    const { niveaux, periodes, filtres, auth } = usePage<MoyenneProps>().props;

    const [selectedEnseignementId, setSelectedEnseignementId] =
        useState<string>(enTexte(filtres?.enseignement));
    const [selectedClasseId, setSelectedClasseId] = useState<string>(
        enTexte(filtres?.classe),
    );
    const [selectedPeriodeId, setSelectedPeriodeId] = useState<string>(
        enTexte(filtres?.periode),
    );
    const [moyennes, setMoyennes] = useState<Moyenne[]>([]);
    const [coefficient, setCoefficient] = useState<string>('');

    const { getMoyennes, udpateAppreciation, loading, enregistrement } =
        useProfesseurMoyenne();
    const { updateCoefficientEnseignementInclasse } = useEnseignement();

    // Enseignements du professeur connecté dans la classe sélectionnée
    const enseignements = useMemo(
        () =>
            (niveaux
                .find((n) => n.id === Number(selectedClasseId))
                ?.enseignements?.filter(
                    (ens) => ens.professeur.id === auth.user.professeur?.id,
                ) ?? []) as Enseignement[],
        [niveaux, selectedClasseId, auth.user.professeur?.id],
    );

    // Changer de classe annule le choix de l'enseignement (il dépend de la classe)
    const changerClasse = (classeId: string) => {
        setSelectedClasseId(classeId);
        setSelectedEnseignementId('');
    };

    // Récupération des moyennes des étudiants
    useEffect(() => {
        if (selectedClasseId && selectedEnseignementId && selectedPeriodeId) {
            async function loadMoyennes() {
                const result = await getMoyennes(
                    Number(selectedClasseId),
                    Number(selectedEnseignementId),
                    Number(selectedPeriodeId),
                );

                setMoyennes(result?.data ?? []);
                setCoefficient(String(result?.coefficient ?? ''));
            }

            loadMoyennes();
        }
        // getMoyennes est recréée à chaque rendu : seule la sélection déclenche le chargement
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedClasseId, selectedEnseignementId, selectedPeriodeId]);

    const handleUpdateCoefficient = async () => {
        await updateCoefficientEnseignementInclasse(
            Number(selectedEnseignementId),
            Number(selectedClasseId),
            Number(coefficient),
        );
    };

    // Met à jour la ligne dès que le serveur confirme : pas besoin de recharger la page
    const handleUpdateAppreciation = async (
        moyenneId: number,
        appreciation: string,
    ) => {
        const enregistree = await udpateAppreciation(moyenneId, appreciation);

        if (enregistree) {
            setMoyennes((courantes) =>
                courantes.map((moyenne) =>
                    moyenne.moyenne_id === moyenneId
                        ? { ...moyenne, appreciation }
                        : moyenne,
                ),
            );
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Notes & Moyennes" />

            <div className="space-y-6 p-6">
                <MoyenneHeaderSection />

                <MoyenneFilterSection
                    enseignements={enseignements}
                    niveaux={niveaux}
                    periodes={periodes}
                    selectedClasseId={selectedClasseId}
                    onSelectedClasseId={changerClasse}
                    selectedEnseignementId={selectedEnseignementId}
                    onSelectedEnseignementId={setSelectedEnseignementId}
                    selectedPeriodeId={selectedPeriodeId}
                    onSelectedPeriodeId={setSelectedPeriodeId}
                />

                {loading ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center text-muted-foreground">
                        <Loader className="h-10 w-10 animate-spin" />
                    </div>
                ) : moyennes.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center text-muted-foreground">
                        <BookOpen className="mb-3 h-12 w-12 opacity-20" />
                        <p className="text-sm font-medium">
                            Sélectionnez un enseignement, une classe et une
                            période
                        </p>
                        <p className="mt-1 text-xs">
                            Les notes et moyennes s'afficheront ici.
                        </p>
                    </div>
                ) : (
                    <MoyenneTableauSection
                        moyennes={moyennes}
                        coefficient={coefficient}
                        onChangeCoefficient={setCoefficient}
                        onUpdateCoefficient={handleUpdateCoefficient}
                        onUpdateAppreciation={handleUpdateAppreciation}
                        enregistrement={enregistrement}
                    />
                )}
            </div>
        </AppLayout>
    );
}
