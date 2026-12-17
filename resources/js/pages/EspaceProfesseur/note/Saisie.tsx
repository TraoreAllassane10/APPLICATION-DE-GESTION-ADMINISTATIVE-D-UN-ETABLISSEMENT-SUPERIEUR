import { Lock, Save, Users } from 'lucide-react';
import { KeyboardEvent, useEffect, useMemo, useState } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Evaluation } from '@/features/evaluations/types/evaluation.types';
import useProfesseurNote from '@/features/note/hooks/useProfesseurNote';
import { EtudiantNote } from '@/features/note/types/note.types';
import AppLayout from '@/layouts/app-layout';
import { dashboard, evaluations } from '@/routes/professeur';
import { BreadcrumbItem } from '@/types';
import { formatDate } from '@/utils/date';
import { Head, router, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Tableau de bord', href: dashboard().url },
    { title: 'Evaluations', href: evaluations().url },
    { title: 'Saisie des notes', href: '#' },
];

const MESSAGE_MODIFICATIONS =
    'Des notes ne sont pas enregistrées. Quitter la page sans enregistrer ?';

interface SaisieProps {
    evaluation: Evaluation;
    /** Inscriptions dont le bulletin de la période est publié : notes non modifiables */
    inscriptionsVerrouillees: number[];
    [key: string]: unknown;
}

const formatNombre = (valeur: number) =>
    new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(valeur);

// Une ligne par étudiant, même s'il est inscrit dans plusieurs classes de l'enseignement
function etudiantsInitiaux(evaluation: Evaluation): EtudiantNote[] {
    const parInscription = new Map<number, EtudiantNote>();

    evaluation.enseignement.niveaux.forEach((niveau) => {
        niveau.inscriptions?.forEach((inscription) => {
            const dejaListe = parInscription.get(inscription.id);
            if (dejaListe) {
                dejaListe.classes?.push(niveau.id);
                return;
            }

            const noteEtudiant = evaluation.notes.find(
                (note) => note.inscription_id === inscription.id,
            );

            parInscription.set(inscription.id, {
                id: inscription.id,
                nom: `${inscription.etudiant.nom} ${inscription.etudiant.prenom}`,
                classes: [niveau.id],
                // Une note de 0 est une vraie note : on ne teste pas la valeur « truthy »
                note:
                    noteEtudiant &&
                    !noteEtudiant.est_absent &&
                    noteEtudiant.valeur !== null
                        ? Number(noteEtudiant.valeur) / evaluation.coefficient
                        : null,
                absent: noteEtudiant ? noteEtudiant.est_absent : false,
            });
        });
    });

    return Array.from(parInscription.values());
}

// Ce qui est envoyé au serveur : sert aussi à savoir si des notes ont changé depuis le dernier enregistrement
const contenuAEnregistrer = (etudiants: EtudiantNote[]) =>
    etudiants.map((etudiant) => ({
        inscription_id: etudiant.id,
        valeur: etudiant.absent ? null : etudiant.note,
        est_absent: etudiant.absent,
    }));

// Entrée : passe à la note suivante (les champs désactivés sont sautés)
const allerALaNoteSuivante = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;

    event.preventDefault();

    const champs = Array.from(
        document.querySelectorAll<HTMLInputElement>(
            'input[data-saisie-note]:not(:disabled)',
        ),
    );
    const suivant = champs[champs.indexOf(event.currentTarget) + 1];

    if (suivant) {
        suivant.focus();
        suivant.select();
    }
};

export default function Saisie() {
    const { evaluation, inscriptionsVerrouillees = [] } =
        usePage<SaisieProps>().props;

    const estVerrouille = (inscriptionId: number) =>
        inscriptionsVerrouillees.includes(inscriptionId);

    const [etudiants, setEtudiants] = useState<EtudiantNote[]>(() =>
        etudiantsInitiaux(evaluation),
    );
    // Dernier état enregistré, pour détecter les modifications en attente
    const [dernierEnregistrement, setDernierEnregistrement] = useState(() =>
        JSON.stringify(contenuAEnregistrer(etudiantsInitiaux(evaluation))),
    );
    const modificationsEnAttente =
        JSON.stringify(contenuAEnregistrer(etudiants)) !==
        dernierEnregistrement;

    const [selectedClass, setSelectedClass] = useState('all');

    const etudiantsAffiches =
        selectedClass === 'all'
            ? etudiants
            : etudiants.filter((etudiant) =>
                  etudiant.classes?.includes(Number(selectedClass)),
              );

    // Avertit avant de quitter la page (lien interne ou fermeture de l'onglet) si des notes ne sont pas enregistrées
    useEffect(() => {
        if (!modificationsEnAttente) return;

        const retirerAvertissementNavigation = router.on('before', (event) => {
            if (!window.confirm(MESSAGE_MODIFICATIONS)) {
                event.preventDefault();
            }
        });

        const avertirAvantFermeture = (event: BeforeUnloadEvent) => {
            event.preventDefault();
        };
        window.addEventListener('beforeunload', avertirAvantFermeture);

        return () => {
            retirerAvertissementNavigation();
            window.removeEventListener('beforeunload', avertirAvantFermeture);
        };
    }, [modificationsEnAttente]);

    const updateNote = (studentId: number, value: string) => {
        setEtudiants((current) =>
            current.map((student) => {
                if (student.id !== studentId) {
                    return student;
                }

                if (value === '') {
                    return { ...student, note: null };
                }

                const note = Number(value);

                if (Number.isNaN(note)) {
                    return student;
                }

                return {
                    ...student,
                    note: Math.min(evaluation.note_maximale, Math.max(0, note)),
                };
            }),
        );
    };

    const updateAbsence = (studentId: number, absent: boolean) => {
        setEtudiants((current) =>
            current.map((student) =>
                student.id === studentId
                    ? { ...student, absent, note: absent ? null : student.note }
                    : student,
            ),
        );
    };

    // Statistiques des étudiants affichés, mises à jour pendant la saisie
    const statistiques = useMemo(() => {
        const notes = etudiantsAffiches
            .filter((etudiant) => !etudiant.absent && etudiant.note !== null)
            .map((etudiant) => etudiant.note as number);

        return {
            total: etudiantsAffiches.length,
            saisies: etudiantsAffiches.filter(
                (etudiant) => etudiant.absent || etudiant.note !== null,
            ).length,
            absents: etudiantsAffiches.filter((etudiant) => etudiant.absent)
                .length,
            moyenne:
                notes.length > 0
                    ? notes.reduce((somme, note) => somme + note, 0) /
                      notes.length
                    : null,
            minimum: notes.length > 0 ? Math.min(...notes) : null,
            maximum: notes.length > 0 ? Math.max(...notes) : null,
            sousLaMoyenne: notes.filter(
                (note) => note < evaluation.note_maximale / 2,
            ).length,
        };
    }, [etudiantsAffiches, evaluation.note_maximale]);

    const { updateNotes, loading } = useProfesseurNote();

    // Enregistre les notes
    const handleSave = async () => {
        const contenu = contenuAEnregistrer(etudiants);
        const enregistre = await updateNotes({
            evaluation_id: evaluation.id,
            notes: contenu,
        });

        if (enregistre) {
            setDernierEnregistrement(JSON.stringify(contenu));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Saisir de notes" />

            <div className="mx-auto w-full max-w-7xl space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Saisie des notes
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            {evaluation.titre} —{' '}
                            {evaluation.enseignement.cours.nom}
                        </p>

                        <p className="text-sm text-muted-foreground">
                            {formatDate(new Date(evaluation.date))}
                        </p>
                    </div>

                    <div className="flex flex-col items-stretch gap-2 md:items-end">
                        <Button
                            onClick={handleSave}
                            disabled={loading}
                            className="w-full md:w-auto"
                        >
                            <Save className="mr-2 h-4 w-4" />
                            {loading ? 'Enregistrement...' : 'Enregistrer'}
                        </Button>
                        {modificationsEnAttente && (
                            <p
                                className="text-xs font-medium text-amber-700 dark:text-amber-400"
                                aria-live="polite"
                            >
                                Modifications non enregistrées
                            </p>
                        )}
                    </div>
                </div>

                {inscriptionsVerrouillees.length > 0 && (
                    <Alert>
                        <Lock aria-hidden="true" />
                        <AlertDescription>
                            Le bulletin de {inscriptionsVerrouillees.length}{' '}
                            étudiant
                            {inscriptionsVerrouillees.length > 1 ? 's' : ''} est
                            publié : leurs notes ne sont plus modifiables.
                        </AlertDescription>
                    </Alert>
                )}

                {/* Filtres */}
                <Card>
                    <CardContent className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-3">
                            <Users className="h-4 w-4 text-muted-foreground" />

                            <div>
                                <p className="text-sm font-medium">Classe</p>

                                <p className="text-xs text-muted-foreground">
                                    Filtrer les étudiants
                                </p>
                            </div>
                        </div>

                        <Select
                            value={selectedClass}
                            onValueChange={setSelectedClass}
                        >
                            <SelectTrigger
                                className="w-full md:w-[220px]"
                                aria-label="Filtrer les étudiants par classe"
                            >
                                <SelectValue placeholder="Sélectionner une classe" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="all">
                                    Toutes les classes
                                </SelectItem>
                                {evaluation.enseignement.niveaux.map(
                                    (classe) => (
                                        <SelectItem
                                            key={classe.id}
                                            value={classe.id.toString()}
                                        >
                                            {classe.nom}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                    </CardContent>
                </Card>

                {/* Tableau */}
                <Card>
                    <CardHeader className="border-b">
                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                            <div>
                                <h2 className="font-semibold">
                                    Liste des étudiants
                                </h2>

                                <p className="text-sm text-muted-foreground">
                                    Saisissez les notes sur{' '}
                                    {evaluation.note_maximale} et indiquez les
                                    absences. Entrée passe à l’étudiant suivant.
                                </p>
                            </div>

                            <div
                                className="flex flex-wrap gap-4 text-sm"
                                aria-live="polite"
                            >
                                <div>
                                    <span className="text-muted-foreground">
                                        Saisies :
                                    </span>{' '}
                                    <span className="font-medium tabular-nums">
                                        {statistiques.saisies} /{' '}
                                        {statistiques.total}
                                    </span>
                                </div>

                                <div>
                                    <span className="text-muted-foreground">
                                        Absents :
                                    </span>{' '}
                                    <span className="font-medium tabular-nums">
                                        {statistiques.absents}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[60px] text-center">
                                            #
                                        </TableHead>

                                        <TableHead>Étudiant</TableHead>

                                        <TableHead className="w-[150px]">
                                            Note
                                        </TableHead>

                                        <TableHead className="w-[120px] text-center">
                                            Absent
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {etudiantsAffiches.length === 0 && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={4}
                                                className="h-24 text-center text-sm text-muted-foreground"
                                            >
                                                Aucun étudiant inscrit dans
                                                cette classe.
                                            </TableCell>
                                        </TableRow>
                                    )}

                                    {etudiantsAffiches.map((student, index) => (
                                        <TableRow key={student.id}>
                                            {/* Numéro */}
                                            <TableCell className="text-center text-muted-foreground">
                                                {index + 1}
                                            </TableCell>

                                            {/* Étudiant */}
                                            <TableCell>
                                                <span className="font-medium">
                                                    {student.nom}
                                                </span>
                                                {estVerrouille(student.id) && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="ml-2"
                                                    >
                                                        <Lock aria-hidden="true" />
                                                        Bulletin publié
                                                    </Badge>
                                                )}
                                            </TableCell>

                                            {/* Note */}
                                            <TableCell>
                                                <div className="relative w-[100px]">
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        max={
                                                            evaluation.note_maximale
                                                        }
                                                        step={0.25}
                                                        value={
                                                            student.note ?? ''
                                                        }
                                                        disabled={
                                                            student.absent ||
                                                            estVerrouille(
                                                                student.id,
                                                            )
                                                        }
                                                        onChange={(event) =>
                                                            updateNote(
                                                                student.id,
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        onKeyDown={
                                                            allerALaNoteSuivante
                                                        }
                                                        data-saisie-note
                                                        aria-label={`Note de ${student.nom}`}
                                                        className="pr-8 text-center"
                                                        placeholder="—"
                                                    />

                                                    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted-foreground">
                                                        /
                                                        {
                                                            evaluation.note_maximale
                                                        }
                                                    </span>
                                                </div>
                                            </TableCell>

                                            {/* Absent */}
                                            <TableCell>
                                                <div className="flex justify-center">
                                                    <Checkbox
                                                        checked={student.absent}
                                                        disabled={estVerrouille(
                                                            student.id,
                                                        )}
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            updateAbsence(
                                                                student.id,
                                                                checked ===
                                                                    true,
                                                            )
                                                        }
                                                        aria-label={`Absent - ${student.nom}`}
                                                    />
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                {/* Résumé */}
                <div className="flex flex-col gap-4 rounded-lg border bg-muted/30 p-4 md:flex-row md:items-center md:justify-between">
                    <dl
                        className="flex flex-wrap gap-x-6 gap-y-2 text-sm"
                        aria-live="polite"
                    >
                        <div className="flex gap-1">
                            <dt className="text-muted-foreground">Moyenne :</dt>
                            <dd className="font-semibold tabular-nums">
                                {statistiques.moyenne === null
                                    ? '—'
                                    : `${formatNombre(statistiques.moyenne)} / ${evaluation.note_maximale}`}
                            </dd>
                        </div>
                        <div className="flex gap-1">
                            <dt className="text-muted-foreground">
                                Min / Max :
                            </dt>
                            <dd className="font-semibold tabular-nums">
                                {statistiques.minimum === null ||
                                statistiques.maximum === null
                                    ? '—'
                                    : `${formatNombre(statistiques.minimum)} / ${formatNombre(statistiques.maximum)}`}
                            </dd>
                        </div>
                        <div className="flex gap-1">
                            <dt className="text-muted-foreground">
                                Sous la moyenne :
                            </dt>
                            <dd className="font-semibold tabular-nums">
                                {statistiques.sousLaMoyenne}
                            </dd>
                        </div>
                    </dl>

                    <Button
                        onClick={handleSave}
                        disabled={loading}
                        className="w-full md:w-auto"
                    >
                        <Save className="mr-2 h-4 w-4" />
                        {loading
                            ? 'Enregistrement...'
                            : 'Enregistrer les notes'}
                    </Button>
                </div>
            </div>
        </AppLayout>
    );
}
