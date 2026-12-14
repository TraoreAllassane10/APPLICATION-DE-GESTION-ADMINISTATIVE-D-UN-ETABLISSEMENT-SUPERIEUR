import {
    ArrowLeft,
    Award,
    Search,
    TrendingUp,
    UserX,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Card } from '@/components/ui/card';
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
import useNote from '@/features/note/hooks/useNote';
import { EtudiantNote } from '@/features/note/types/note.types';
import AppLayout from '@/layouts/app-layout';
import { evaluations } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { formatDate } from '@/utils/date';
import { Head, Link, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Tableau de bord', href: '/dashboard' },
    { title: 'Evaluations', href: '/evaluations' },
    { title: 'Consulter les notes', href: '#' },
];

// Ligne du tableau : la note de l'étudiant, avec son matricule et sa classe
interface LigneNote extends EtudiantNote {
    matricule: string | null;
    classeId: number;
    classe: string;
}

const STYLE_APPRECIATION = {
    succes: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
    info: 'bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
    erreur: 'bg-destructive/10 text-destructive',
    alerte: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    neutre: 'bg-muted text-muted-foreground',
} as const;

/**
 * Appréciation calculée sur 20, quel que soit le barème de l'évaluation (/10 ou /20).
 */
function getAppreciation(
    note: number | null,
    absent: boolean,
    noteMaximale: number,
): { libelle: string; style: keyof typeof STYLE_APPRECIATION } {
    if (absent) return { libelle: 'Absent', style: 'alerte' };

    if (note === null) return { libelle: 'Non saisie', style: 'neutre' };

    const surVingt = (note * 20) / noteMaximale;

    if (surVingt < 10) return { libelle: 'Insuffisant', style: 'erreur' };

    if (surVingt < 12) return { libelle: 'Passable', style: 'info' };

    if (surVingt < 14) return { libelle: 'Assez bien', style: 'info' };

    if (surVingt < 16) return { libelle: 'Bien', style: 'info' };

    if (surVingt < 18) return { libelle: 'Très bien', style: 'succes' };

    return { libelle: 'Excellent', style: 'succes' };
}

const formatNote = (valeur: number) =>
    valeur.toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

interface SaisieProps {
    evaluation: Evaluation;
    [key: string]: unknown;
}

export default function Saisie() {
    const { evaluation } = usePage<SaisieProps>().props;

    let initialEtudiant: LigneNote[] = [];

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
                matricule: inscription.etudiant.matricule_secondaire ?? null,
                classeId: niveau.id,
                classe: niveau.nom,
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

    const [etudiants, setEtudiants] = useState<LigneNote[]>(initialEtudiant);

    const [selectedClass, setSelectedClass] = useState('all');

    const [recherche, setRecherche] = useState('');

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

    // Filtres : classe et recherche par nom ou matricule
    const etudiantsFiltres = useMemo(() => {
        const terme = recherche.trim().toLowerCase();

        return etudiants.filter((etudiant) => {
            const correspondClasse =
                selectedClass === 'all' ||
                String(etudiant.classeId) === selectedClass;

            const correspondRecherche =
                terme === '' ||
                etudiant.nom.toLowerCase().includes(terme) ||
                (etudiant.matricule ?? '').toLowerCase().includes(terme);

            return correspondClasse && correspondRecherche;
        });
    }, [etudiants, recherche, selectedClass]);

    const statistics = useMemo(() => {
        const presentStudents = etudiants.filter(
            (student) => !student.absent && student.note !== null,
        );

        const total = presentStudents.reduce(
            (sum, student) => sum + (student.note ?? 0),
            0,
        );

        return {
            evalues: presentStudents.length,
            moyenne:
                presentStudents.length > 0
                    ? total / presentStudents.length
                    : null,
            plusHaute:
                presentStudents.length > 0
                    ? Math.max(
                          ...presentStudents.map(
                              (student) => student.note ?? 0,
                          ),
                      )
                    : null,
            total: etudiants.length,
            absents: etudiants.filter((student) => student.absent).length,
            saisies: etudiants.filter(
                (student) => student.absent || student.note !== null,
            ).length,
        };
    }, [etudiants]);

    const absentsFiltres = etudiantsFiltres.filter(
        (student) => student.absent,
    ).length;

    const { updateNotes, loading } = useNote();

    // const handleSave = async () => {
    //     const payload = etudiants.map((etudiant) => ({
    //         inscription_id: etudiant.id,
    //         valeur: etudiant.absent ? null : etudiant.note,
    //         est_absent: etudiant.absent,
    //     }));

    //     await updateNotes({ evaluation_id: evaluation.id, notes: payload });
    // };

    const bareme = evaluation.note_maximale;

    const cartes = [
        {
            label: 'Étudiants évalués',
            value: String(statistics.evalues),
            icon: Users,
            iconClass: 'bg-muted text-chart-3 dark:text-foreground',
            valueClass: 'text-chart-3 dark:text-foreground',
        },
        {
            label: 'Moyenne de classe',
            value:
                statistics.moyenne !== null
                    ? `${formatNote(statistics.moyenne)} / ${bareme}`
                    : '—',
            icon: TrendingUp,
            iconClass:
                'bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
            valueClass: 'text-chart-3 dark:text-foreground',
        },
        {
            label: 'Note la plus haute',
            value:
                statistics.plusHaute !== null
                    ? `${formatNote(statistics.plusHaute)} / ${bareme}`
                    : '—',
            icon: Award,
            iconClass:
                'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
            valueClass: 'text-emerald-800 dark:text-emerald-300',
        },
        {
            label: 'Absents',
            value: String(statistics.absents),
            icon: UserX,
            iconClass:
                'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
            valueClass: 'text-amber-800 dark:text-amber-300',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Consulter les notes" />

            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                {/* Lien retour + en-tête */}
                <div className="flex flex-col gap-2">
                    <Link
                        href={evaluations().url}
                        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Retour aux évaluations
                    </Link>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                            Consulter les notes
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                            {evaluation.titre} —{' '}
                            {evaluation.enseignement.cours.nom} •{' '}
                            {formatDate(new Date(evaluation.date))} • Coeff.{' '}
                            {evaluation.coefficient}
                        </p>
                    </div>
                </div>

                {/* Indicateurs synthétiques */}
                <section
                    aria-label="Statistiques de l'évaluation"
                    className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4"
                >
                    {cartes.map(
                        ({
                            label,
                            value,
                            icon: Icon,
                            iconClass,
                            valueClass,
                        }) => (
                            <Card
                                key={label}
                                className="flex h-full flex-row items-center justify-between gap-4 rounded-lg p-6 shadow-sm"
                            >
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        {label}
                                    </p>
                                    <p
                                        className={`mt-1 text-2xl font-bold tabular-nums ${valueClass}`}
                                    >
                                        {value}
                                    </p>
                                </div>
                                <div
                                    className={`flex size-10 shrink-0 items-center justify-center rounded-full ${iconClass}`}
                                >
                                    <Icon
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </div>
                            </Card>
                        ),
                    )}
                </section>

                {/* Barre de filtres */}
                <Card
                    role="region"
                    aria-label="Filtrer les étudiants"
                    className="rounded-lg p-6 shadow-sm"
                >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-1 flex-wrap items-center gap-4">
                            <div className="relative min-w-[220px] flex-1">
                                <Search
                                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <Input
                                    type="search"
                                    value={recherche}
                                    onChange={(e) =>
                                        setRecherche(e.target.value)
                                    }
                                    aria-label="Rechercher un étudiant"
                                    placeholder="Rechercher un étudiant par nom ou matricule..."
                                    className="h-10 pl-9"
                                />
                            </div>

                            <Select
                                value={selectedClass}
                                onValueChange={setSelectedClass}
                            >
                                <SelectTrigger
                                    aria-label="Filtrer par classe"
                                    className="h-10 w-full sm:w-[200px]"
                                >
                                    <SelectValue placeholder="Toutes les classes" />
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
                        </div>

                        <div className="flex shrink-0 items-center gap-6 text-sm text-muted-foreground tabular-nums">
                            <span>
                                Étudiants :{' '}
                                <strong className="text-foreground">
                                    {etudiantsFiltres.length}
                                </strong>
                            </span>
                            <span>
                                Absents :{' '}
                                <strong className="text-foreground">
                                    {absentsFiltres}
                                </strong>
                            </span>
                        </div>
                    </div>
                </Card>

                {/* Liste des étudiants */}
                <Card
                    role="region"
                    aria-labelledby="titre-liste-etudiants"
                    className="gap-0 overflow-hidden rounded-lg py-0 shadow-sm"
                >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b p-6">
                        <div>
                            <h2
                                id="titre-liste-etudiants"
                                className="text-lg font-semibold text-chart-3 dark:text-foreground"
                            >
                                Liste des étudiants
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Saisissez les notes sur{' '}
                                {evaluation.note_maximale} et indiquez les
                                absences.
                            </p>
                        </div>
                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-800 tabular-nums dark:bg-blue-950 dark:text-blue-300">
                            {statistics.saisies} / {statistics.total} notes
                            saisies
                        </span>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted hover:bg-muted">
                                <TableHead className="w-14 px-6 py-3 text-secondary-foreground">
                                    #
                                </TableHead>
                                <TableHead className="px-4 py-3 text-secondary-foreground">
                                    Matricule
                                </TableHead>
                                <TableHead className="px-4 py-3 text-secondary-foreground">
                                    Étudiant
                                </TableHead>
                                <TableHead className="px-4 py-3 text-secondary-foreground">
                                    Classe
                                </TableHead>
                                <TableHead className="w-[150px] px-4 py-3 text-secondary-foreground">
                                    Note
                                </TableHead>
                                <TableHead className="px-4 py-3 text-secondary-foreground">
                                    Appréciation
                                </TableHead>
                                <TableHead className="w-[120px] px-6 py-3 text-center text-secondary-foreground">
                                    Absent
                                </TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {etudiantsFiltres.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className="px-6 py-10 text-center text-sm text-muted-foreground"
                                    >
                                        {etudiants.length === 0
                                            ? 'Aucun étudiant inscrit dans les classes de cet enseignement.'
                                            : 'Aucun étudiant ne correspond à votre recherche.'}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                etudiantsFiltres.map((student, index) => {
                                    const appreciation = getAppreciation(
                                        student.note,
                                        student.absent,
                                        evaluation.note_maximale,
                                    );

                                    return (
                                        <TableRow key={student.id}>
                                            {/* Numéro */}
                                            <TableCell className="px-6 py-3 text-muted-foreground tabular-nums">
                                                {index + 1}
                                            </TableCell>

                                            {/* Matricule */}
                                            <TableCell className="px-4 py-3">
                                                <span className="inline-flex items-center rounded bg-muted px-2 py-0.5 text-xs font-medium text-secondary-foreground tabular-nums">
                                                    {student.matricule ?? '—'}
                                                </span>
                                            </TableCell>

                                            {/* Étudiant */}
                                            <TableCell className="px-4 py-3">
                                                <span className="font-medium">
                                                    {student.nom}
                                                </span>
                                            </TableCell>

                                            {/* Classe */}
                                            <TableCell className="px-4 py-3">
                                                <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                                                    {student.classe}
                                                </span>
                                            </TableCell>

                                            {/* Note (inchangée) */}
                                            <TableCell className="px-4 py-3">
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
                                                        disabled={true}
                                                        onChange={(event) => {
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

                                            {/* Appréciation */}
                                            <TableCell className="px-4 py-3">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLE_APPRECIATION[appreciation.style]}`}
                                                >
                                                    {appreciation.libelle}
                                                </span>
                                            </TableCell>

                                            {/* Absent (inchangée) */}
                                            <TableCell className="px-6 py-3">
                                                <div className="flex justify-center">
                                                    <Checkbox
                                                        disabled={true}
                                                        checked={student.absent}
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
                                })
                            )}
                        </TableBody>
                    </Table>
                </Card>
            </div>
        </AppLayout>
    );
}
