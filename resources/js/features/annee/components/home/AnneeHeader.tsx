import AnneeCreateSheet from '@/features/annee/components/home/AnneeCreateSheet';

// Entête de la liste des années : titre et bouton de création
export default function AnneeHeader() {
    return (
        <div className="my-2 flex place-items-center justify-between">
            <h1 className="text-2xl font-bold">
                Gestion des années académiques
            </h1>

            <AnneeCreateSheet />
        </div>
    );
}
