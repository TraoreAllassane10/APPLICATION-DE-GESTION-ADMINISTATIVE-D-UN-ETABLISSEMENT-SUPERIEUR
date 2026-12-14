import { Card } from '@/components/ui/card';
import useEnseignement from '@/features/enseignement/hooks/useEnseignement';
import { Enseignement } from '@/features/enseignement/types/enseignement.types';
import MoyenneFilterSection from '@/features/moyenne/components/MoyenneFilterSection';
import MoyenneHeaderSection from '@/features/moyenne/components/MoyenneHeaderSection';
import MoyenneTableauSection from '@/features/moyenne/components/MoyenneTableauSection';
import useMoyenne from '@/features/moyenne/hooks/useMoyenne';
import { Moyenne } from '@/features/moyenne/types/moyennes.types';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem, DataNiveau, Periode } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { BookOpen, Loader } from 'lucide-react';
import { useEffect, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Notes & Moyennes', href: '/moyennes' },
];

interface MoyenneProps {
    niveaux: DataNiveau[];
    periodes: Periode[];
    [key: string]: unknown;
}

export default function Index() {
    const { niveaux, periodes } = usePage<MoyenneProps>().props;

    const [selectedEnseignementId, setSelectedEnseignementId] =
        useState<string>('');
    const [selectedClasseId, setSelectedClasseId] = useState<string>('');
    const [selectedPeriodeId, setSelectedPeriodeId] = useState<string>('');
    const [enseignements, setEnseignements] = useState<Enseignement[]>([]);
    const [moyennes, setMoyennes] = useState<Moyenne[]>([]);
    const [coefficient, setCoefficient] = useState<string>('');

    const { getMoyennes, loading } = useMoyenne();
    const { updateCoefficientEnseignementInclasse } = useEnseignement();

    // Récupère les enseignements de la classe sélectionnée
    useEffect(() => {
        setSelectedEnseignementId('');
        setEnseignements([]);

        const enseignementClasseSelectionnee = niveaux.find(
            (n) => n.id === Number(selectedClasseId),
        )?.enseignements;

        if (enseignementClasseSelectionnee) {
            setEnseignements(enseignementClasseSelectionnee as Enseignement[]);
        }
    }, [selectedClasseId, niveaux]);

    // Récupération des moyennes des étudiants
    useEffect(() => {
        if (selectedClasseId && selectedEnseignementId && selectedPeriodeId) {
            async function loadMoyennes() {
                const result = await getMoyennes(
                    Number(selectedClasseId),
                    Number(selectedEnseignementId),
                    Number(selectedPeriodeId),
                );

                setMoyennes(result.data ?? []);
                setCoefficient(String(result.coefficient ?? ''));
            }

            loadMoyennes();
        }
    }, [selectedClasseId, selectedEnseignementId, selectedPeriodeId]);

    const handleUpdateCoefficient = async () => {
        await updateCoefficientEnseignementInclasse(
            Number(selectedEnseignementId),
            Number(selectedClasseId),
            Number(coefficient),
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Notes & Moyennes" />

            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <MoyenneHeaderSection />

                <MoyenneFilterSection
                    enseignements={enseignements}
                    niveaux={niveaux}
                    periodes={periodes}
                    selectedClasseId={selectedClasseId}
                    onSelectedClasseId={setSelectedClasseId}
                    selectedEnseignementId={selectedEnseignementId}
                    onSelectedEnseignementId={setSelectedEnseignementId}
                    selectedPeriodeId={selectedPeriodeId}
                    onSelectedPeriodeId={setSelectedPeriodeId}
                />

                {loading ? (
                    <Card
                        role="status"
                        aria-label="Chargement des moyennes"
                        className="flex items-center justify-center rounded-lg py-20 shadow-sm"
                    >
                        <Loader className="size-8 animate-spin text-muted-foreground" />
                    </Card>
                ) : moyennes.length === 0 ? (
                    <Card className="flex flex-col items-center justify-center gap-0 rounded-lg py-20 text-center shadow-sm">
                        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-muted">
                            <BookOpen className="size-6 text-muted-foreground" />
                        </div>
                        <p className="text-sm font-medium">
                            Sélectionnez une classe, un enseignement et une
                            période
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Les notes et moyennes s'afficheront ici.
                        </p>
                    </Card>
                ) : (
                    <MoyenneTableauSection
                        moyennes={moyennes}
                        coefficient={coefficient}
                        onChangeCoefficient={setCoefficient}
                        onUpdateCoefficient={handleUpdateCoefficient}
                    />
                )}
            </div>
        </AppLayout>
    );
}
