import ProfesseurController from '@/actions/App/Modules/Professeur/Controllers/ProfesseurController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Combobox,
    ComboboxChip,
    ComboboxChips,
    ComboboxChipsInput,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxItem,
    ComboboxList,
    ComboboxValue,
} from '@/components/ui/combobox';
import { FieldDescription, FieldLegend, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Spinner } from '@/components/ui/spinner';
import { Cours } from '@/features/cours/types/cours.types';
import ChampObligatoire from '@/features/professeur/components/form/ChampObligatoire';
import ProfesseurFonctionFields from '@/features/professeur/components/form/ProfesseurFonctionFields';
import ProfesseurIdentiteFields from '@/features/professeur/components/form/ProfesseurIdentiteFields';
import { Professeur } from '@/features/professeur/types/professeur.types';
import AppLayout from '@/layouts/app-layout';
import { professeur as professeurIndex } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { Form, Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Professeurs', href: professeurIndex().url },
    { title: 'Nouvel enseignant', href: ProfesseurController.create().url },
];

interface ProfesseurCreateProps {
    professeurs: Professeur[];
    cours: Cours[];
    [key: string]: unknown;
}

type Option = '1' | '2';

function Create() {
    const { professeurs, cours } = usePage<ProfesseurCreateProps>().props;

    const [option, setOption] = useState<Option>('1');
    const [professeurId, setProfesseurId] = useState<string>('');
    const [disciplines, setDisciplines] = useState<string[]>([]);

    const existant = option === '2';
    const enseignantSelectionne = professeurs.find(
        (prof) => String(prof.id) === professeurId,
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nouvel enseignant" />

            <Form
                {...ProfesseurController.store.form()}
                onSuccess={() =>
                    toast.success('Enseignant enregistré avec succès !')
                }
                className="space-y-6 p-6"
            >
                {({ errors, processing }) => (
                    <>
                        <div>
                            <Link
                                href={professeurIndex()}
                                className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" /> Retour aux
                                enseignants
                            </Link>
                            <h1 className="text-2xl font-bold tracking-tight">
                                Nouvel enseignant
                            </h1>
                            <p className="mt-0.5 text-sm text-muted-foreground">
                                Remplissez les informations pour enregistrer un
                                enseignant sur l'année de travail.
                            </p>
                        </div>

                        {/* Mode d'enregistrement */}
                        <Card className="shadow-sm">
                            <CardContent className="pb-4">
                                <FieldSet className="w-full max-w-xs">
                                    <FieldLegend variant="label">
                                        Mode d'enregistrement
                                    </FieldLegend>
                                    <FieldDescription>
                                        Choisissez une option d'enregistrement.
                                    </FieldDescription>

                                    <input
                                        type="hidden"
                                        name="option"
                                        value={option}
                                    />
                                    <RadioGroup
                                        value={option}
                                        onValueChange={(valeur) => {
                                            setOption(valeur as Option);
                                            setProfesseurId('');
                                        }}
                                        className="mt-4"
                                    >
                                        <div className="flex items-center gap-3">
                                            <RadioGroupItem
                                                value="1"
                                                id="option-nouvel"
                                            />
                                            <Label htmlFor="option-nouvel">
                                                Nouvel enseignant
                                            </Label>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <RadioGroupItem
                                                value="2"
                                                id="option-existant"
                                                disabled={
                                                    professeurs.length === 0
                                                }
                                            />
                                            <Label htmlFor="option-existant">
                                                Enseignant existant
                                                {professeurs.length === 0 &&
                                                    ' (aucun disponible)'}
                                            </Label>
                                        </div>
                                    </RadioGroup>
                                    <InputError message={errors.option} />
                                </FieldSet>
                            </CardContent>
                        </Card>

                        {/* Choix de l'enseignant existant */}
                        {existant && (
                            <Card>
                                <CardContent className="grid gap-2">
                                    <Label
                                        htmlFor="professeur_id"
                                        className="text-xl"
                                    >
                                        Enseignant <ChampObligatoire />
                                    </Label>
                                    <NativeSelect
                                        id="professeur_id"
                                        name="professeur_id"
                                        value={professeurId}
                                        onChange={(e) =>
                                            setProfesseurId(e.target.value)
                                        }
                                        required
                                        aria-invalid={!!errors.professeur_id}
                                    >
                                        <NativeSelectOption value="" disabled>
                                            Choisir un enseignant
                                        </NativeSelectOption>
                                        {professeurs.map((prof) => (
                                            <NativeSelectOption
                                                key={prof.id}
                                                value={prof.id}
                                            >
                                                {prof.nom_prenom} (
                                                {prof.matricule})
                                            </NativeSelectOption>
                                        ))}
                                    </NativeSelect>
                                    <p className="text-sm text-muted-foreground">
                                        Enseignants des années précédentes, pas
                                        encore enregistrés sur l'année de
                                        travail. Son compte de connexion est
                                        conservé.
                                    </p>
                                    <InputError
                                        message={errors.professeur_id}
                                    />
                                </CardContent>
                            </Card>
                        )}

                        {/* Identité et compte */}
                        <Card>
                            <CardContent className="grid gap-6">
                                <div>
                                    <h2 className="text-xl font-medium">
                                        Informations sur l'identité
                                    </h2>
                                    {existant && (
                                        <p className="text-sm text-muted-foreground">
                                            Identité de l'enseignant existant,
                                            modifiable depuis sa fiche.
                                        </p>
                                    )}
                                </div>

                                {/* La clé recrée les champs quand on change d'option ou d'enseignant */}
                                <ProfesseurIdentiteFields
                                    key={`${option}-${professeurId}`}
                                    errors={errors}
                                    valeurs={
                                        existant
                                            ? enseignantSelectionne
                                            : undefined
                                    }
                                    lectureSeule={existant}
                                />

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">
                                            Email de connexion
                                            {!existant && <ChampObligatoire />}
                                        </Label>
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            autoComplete="off"
                                            required={!existant}
                                            placeholder={
                                                existant
                                                    ? 'Laisser vide pour conserver'
                                                    : undefined
                                            }
                                            aria-invalid={!!errors.email}
                                        />
                                        <InputError message={errors.email} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="password">
                                            Mot de passe
                                            {!existant && <ChampObligatoire />}
                                        </Label>
                                        <Input
                                            id="password"
                                            name="password"
                                            autoComplete="new-password"
                                            required={!existant}
                                            placeholder={
                                                existant
                                                    ? 'Laisser vide pour conserver'
                                                    : undefined
                                            }
                                            aria-invalid={!!errors.password}
                                        />
                                        <InputError message={errors.password} />
                                    </div>
                                </div>

                                {existant && (
                                    <p className="text-sm text-muted-foreground">
                                        Email et mot de passe vides : les
                                        identifiants actuels de l'enseignant
                                        sont conservés.
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Fonction pour l'année de travail */}
                        <Card>
                            <CardContent className="grid gap-6">
                                <h2 className="text-xl font-medium">
                                    Informations sur la fonction
                                </h2>
                                <ProfesseurFonctionFields errors={errors} />
                            </CardContent>
                        </Card>

                        {/* Disciplines enseignées */}
                        <Card>
                            <CardContent className="grid gap-2">
                                <Label
                                    htmlFor="cours_enseignes"
                                    className="text-xl"
                                >
                                    Disciplines enseignées
                                </Label>

                                {disciplines.map((id) => (
                                    <input
                                        key={id}
                                        type="hidden"
                                        name="cours_enseignes[]"
                                        value={id}
                                    />
                                ))}

                                <Combobox
                                    items={cours}
                                    multiple
                                    value={disciplines}
                                    onValueChange={setDisciplines}
                                >
                                    <ComboboxChips>
                                        <ComboboxValue>
                                            {disciplines.map((id) => (
                                                <ComboboxChip key={id}>
                                                    {cours.find(
                                                        (c) =>
                                                            String(c.id) ===
                                                            String(id),
                                                    )?.nom ?? id}
                                                </ComboboxChip>
                                            ))}
                                        </ComboboxValue>
                                        <ComboboxChipsInput
                                            id="cours_enseignes"
                                            placeholder="Sélectionner les disciplines"
                                        />
                                    </ComboboxChips>
                                    <ComboboxContent>
                                        <ComboboxEmpty>
                                            Aucune discipline trouvée.
                                        </ComboboxEmpty>
                                        <ComboboxList>
                                            {(item: Cours) => (
                                                <ComboboxItem
                                                    key={item.id}
                                                    value={item.id}
                                                >
                                                    {item.nom}
                                                </ComboboxItem>
                                            )}
                                        </ComboboxList>
                                    </ComboboxContent>
                                </Combobox>
                                <InputError
                                    message={
                                        errors.cours_enseignes ??
                                        Object.entries(errors).find(([cle]) =>
                                            cle.startsWith('cours_enseignes.'),
                                        )?.[1]
                                    }
                                />
                            </CardContent>
                        </Card>

                        {/* Navigation */}
                        <div className="mt-4 flex justify-between">
                            <Button variant="outline" asChild>
                                <Link href={professeurIndex()}>Retour</Link>
                            </Button>

                            <Button
                                type="submit"
                                className="transition hover:bg-red-800"
                                disabled={processing}
                            >
                                {processing ? <Spinner /> : <CheckCircle />}
                                Enregistrer
                            </Button>
                        </div>
                    </>
                )}
            </Form>
        </AppLayout>
    );
}

export default Create;
