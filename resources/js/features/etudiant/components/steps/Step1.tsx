import { EtudiantFormData } from '../../types/etudiant.types';
import {
    CIVILITES,
    GENRES,
    NATIONALITES,
    PAYS,
    STATUTS,
} from '../EtudiantForm';
import Field from './Field';
import ImageUploader from './ImageUploader';
import SelectInput from './SelectInput';
import TextInput from './TextInput';

export default function Step1({
    data,
    setData,
}: {
    data: EtudiantFormData;
    setData: (d: EtudiantFormData) => void;
    isEdit: boolean;
}) {
    return (
        <div className="flex flex-col gap-6">
            <ImageUploader data={data} setData={setData} />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                <Field label="Civilité" htmlFor="etudiant-civilite" required>
                    <SelectInput
                        id="etudiant-civilite"
                        field="civilite"
                        data={data}
                        setData={setData}
                        options={CIVILITES}
                    />
                </Field>
                <Field label="Genre" htmlFor="etudiant-genre" required>
                    <SelectInput
                        id="etudiant-genre"
                        field="genre"
                        data={data}
                        setData={setData}
                        options={GENRES}
                    />
                </Field>
                <Field label="Statut" htmlFor="etudiant-statut" required>
                    <SelectInput
                        id="etudiant-statut"
                        field="statut"
                        data={data}
                        setData={setData}
                        options={STATUTS}
                    />
                </Field>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field label="Nom" htmlFor="etudiant-nom" required>
                    <TextInput
                        id="etudiant-nom"
                        field="nom"
                        data={data}
                        setData={setData}
                        placeholder="Ex. Kouassi"
                        required
                    />
                </Field>
                <Field label="Prénom" htmlFor="etudiant-prenom" required>
                    <TextInput
                        id="etudiant-prenom"
                        field="prenom"
                        data={data}
                        setData={setData}
                        placeholder="Ex. Aya"
                        required
                    />
                </Field>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field
                    label="Date de naissance"
                    htmlFor="etudiant-date-naissance"
                    required
                >
                    <TextInput
                        id="etudiant-date-naissance"
                        field="date_naissance"
                        data={data}
                        setData={setData}
                        type="date"
                        required
                    />
                </Field>
                <Field
                    label="Lieu de naissance"
                    htmlFor="etudiant-lieu-naissance"
                    required
                >
                    <TextInput
                        id="etudiant-lieu-naissance"
                        field="lieu_naissance"
                        data={data}
                        setData={setData}
                        placeholder="Ville"
                        required
                    />
                </Field>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field
                    label="Nationalité"
                    htmlFor="etudiant-nationalite"
                    required
                >
                    <SelectInput
                        id="etudiant-nationalite"
                        field="nationnalite"
                        data={data}
                        setData={setData}
                        options={NATIONALITES}
                    />
                </Field>
                <Field
                    label="Pays de résidence"
                    htmlFor="etudiant-pays-residence"
                >
                    <SelectInput
                        id="etudiant-pays-residence"
                        field="pays_residence"
                        data={data}
                        setData={setData}
                        options={PAYS}
                        placeholder="Sélectionner un pays"
                    />
                </Field>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field label="IP (identifiant permanent)" htmlFor="etudiant-ip">
                    <TextInput
                        id="etudiant-ip"
                        field="ip"
                        data={data}
                        setData={setData}
                        placeholder="ETU-2024-XXX"
                    />
                </Field>
                <Field
                    label="Matricule secondaire"
                    htmlFor="etudiant-matricule-secondaire"
                >
                    <TextInput
                        id="etudiant-matricule-secondaire"
                        field="matricule_secondaire"
                        data={data}
                        setData={setData}
                        placeholder="Optionnel"
                    />
                </Field>
            </div>
        </div>
    );
}
