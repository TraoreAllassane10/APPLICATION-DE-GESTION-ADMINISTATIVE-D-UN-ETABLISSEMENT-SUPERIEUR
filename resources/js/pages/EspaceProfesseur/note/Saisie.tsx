import { Lock, Save, Users } from 'lucide-react';
import { useMemo, useState } from 'react';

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
import { BreadcrumbItem } from '@/types';
import { formatDate } from '@/utils/date';
import { Head, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Tableau de bord', href: '/professeur/dashboard' },
    { title: 'Evaluations', href: '/professeur/evaluations' },
    { title: 'Saisie des notes', href: '#' },
];

function getAppreciation(note: number | null, absent: boolean) {
    if (absent) return 'Absent';

    if (note === null) return '—';

    if (note < 10) return 'Insuffisant';

    if (note < 12) return 'Passable';

    if (note < 14) return 'Assez bien';

    if (note < 16) return 'Bien';

    if (note < 18) return 'Très bien';

    return 'Excellent';
}

interface SaisieProps {
    evaluation: Evaluation;
    /** Inscriptions dont le bulletin de la période est publié : notes non modifiables */
    inscriptionsVerrouillees: number[];
    [key: string]: unknown;
}

export default function Saisie() {
    const { evaluation, inscriptionsVerrouillees = [] } =
        usePage<SaisieProps>().props;

    const estVerrouille = (inscriptionId: number) =>
        inscriptionsVerrouillees.includes(inscriptionId);

    let initialEtudiant: EtudiantNote[] = [];

    evaluation.enseignement.niveaux.map((niveau) => {
        niveau.inscriptions?.forEach((inscription) => {
            // Recuperer la note de l'etudiant pour cette evaluation s'elle existe
            const noteEtudiant = evaluation.notes.find(
                (note) => note.inscription_id === inscription.id,
            );

            initialEtudiant.push({
                id: inscription.id,
                nom:
                    inscription.etudiant.nom +
                    ' ' +
                    inscription.etudiant.prenom,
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

    const [etudiants, setEtudiants] = useState<EtudiantNote[]>(initialEtudiant);

    const [selectedClass, setSelectedClass] = useState('all');

    const handleChange = (event: any, student: any) => {
        const inputValue = event.target.value;

        if (inputValue === '') {
            updateNote(student.id, '');
            return;
        }

        const numericValue = parseFloat(inputValue);

        if (isNaN(numericValue)) return;

        const clampedValue = Math.min(
            evaluation.note_maximale,
            Math.max(0, numericValue),
        );

        updateNote(student.id, String(clampedValue));
    };

    const updateNote = (studentId: number, value: string) => {
        setEtudiants((current) =>
            current.map((student) => {
                if (student.id !== studentId) {
                    return student;
                }

                if (value === '') {
                    return {
                        ...student,
                        note: null,
                    };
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
            current.map((student: any) =>
                student.id === studentId
                    ? {
                          ...student,
                          absent,
                          note: absent ? null : student.note,
                      }
                    : student,
            ),
        );
    };

    const statistics = useMemo(() => {
        const presentStudents = etudiants.filter(
            (student) => !student.absent && student.note !== null,
        );

        const total = presentStudents.reduce(
            (sum, student) => sum + (student.note ?? 0),
            0,
        );

        const moyenne =
            presentStudents.length > 0 ? total / presentStudents.length : 0;

        return {
            moyenne: moyenne.toFixed(2),
            total: etudiants.length,
            absents: etudiants.filter((student) => student.absent).length,
        };
    }, [etudiants]);

    const { updateNotes, loading } = useProfesseurNote();

    // Enregistre les notes
    const handleSave = async () => {
        const payload = etudiants.map((etudiant) => ({
            inscription_id: etudiant.id,
            valeur: etudiant.absent ? null : etudiant.note,
            est_absent: etudiant.absent,
        }));

        await updateNotes({ evaluation_id: evaluation.id, notes: payload });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Saisir de notes" />

            <div className="mx-auto w-full max-w-7xl space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex items-start gap-3">
                        {/* <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                            <ClipboardList className="h-5 w-5 text-primary" />
                        </div> */}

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
                    </div>

                    <Button
                        onClick={handleSave}
                        disabled={loading}
                        className="w-full transition hover:bg-red-700 md:w-auto"
                    >
                        <Save className="mr-2 h-4 w-4" />
                        {loading ? 'Enregistrement...' : 'Enregistrer'}
                    </Button>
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
                            <SelectTrigger className="w-full md:w-[220px]">
                                <SelectValue placeholder="Sélectionner une classe" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="all">
                                    Toutes les classe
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
                        <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                            <div className="mb-4">
                                <h2 className="font-semibold">
                                    Liste des étudiants
                                </h2>

                                <p className="text-sm text-muted-foreground">
                                    Saisissez les notes sur{' '}
                                    {evaluation.note_maximale} et indiquez les
                                    absences.
                                </p>
                            </div>

                            <div className="flex gap-4 text-sm">
                                <div>
                                    <span className="text-muted-foreground">
                                        Étudiants :
                                    </span>{' '}
                                    <span className="font-medium">
                                        {statistics.total}
                                    </span>
                                </div>

                                <div>
                                    <span className="text-muted-foreground">
                                        Absents :
                                    </span>{' '}
                                    <span className="font-medium">
                                        {statistics.absents}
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
                                    {etudiants.map((student, index) => {
                                        const appreciation = getAppreciation(
                                            student.note,
                                            student.absent,
                                        );

                                        return (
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
                                                    {estVerrouille(
                                                        student.id,
                                                    ) && (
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
                                                                student.note ??
                                                                ''
                                                            }
                                                            disabled={
                                                                student.absent ||
                                                                estVerrouille(
                                                                    student.id,
                                                                )
                                                            }
                                                            onChange={(
                                                                event,
                                                            ) => {
                                                                handleChange(
                                                                    event,
                                                                    student,
                                                                );
                                                            }}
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
                                                            checked={
                                                                student.absent
                                                            }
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
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                {/* Résumé */}
                <div className="flex flex-col gap-4 rounded-lg border bg-muted/30 p-4 md:flex-row md:items-center md:justify-between">
                    <div className="text-sm">
                        <span className="text-muted-foreground">
                            Moyenne de la classe :
                        </span>{' '}
                        <span className="font-semibold">
                            {statistics.moyenne}/ {evaluation.note_maximale}
                        </span>
                    </div>

                    <Button
                        onClick={handleSave}
                        disabled={loading}
                        className="w-full md:w-auto"
                    >
                        <Save className="mr-2 h-4 w-4 transition hover:bg-red-700" />
                        {loading
                            ? 'Enregistrement...'
                            : 'Enregistrer les notes'}
                    </Button>
                </div>
            </div>
        </AppLayout>
    );
}
