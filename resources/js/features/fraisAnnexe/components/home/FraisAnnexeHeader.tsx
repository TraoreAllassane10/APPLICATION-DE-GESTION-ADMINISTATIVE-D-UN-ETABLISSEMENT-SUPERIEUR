import FraisAnnexeCreateSheet from '@/features/fraisAnnexe/components/home/FraisAnnexeCreateSheet';
import { AnneeOption } from '@/features/fraisAnnexe/types/fraisAnnexe.types';

interface FraisAnnexeHeaderProps {
    annees: AnneeOption[];
    anneesDejaConfigurees: number[];
    anneeTravailId: number | null;
}

// Entête de la page des frais annexes : titre et bouton de création
export default function FraisAnnexeHeader(props: FraisAnnexeHeaderProps) {
    return (
        <div className="my-2 flex place-items-center justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold">Frais annexes</h1>
                <p className="text-sm text-muted-foreground">
                    Montant ajouté à la scolarité de chaque inscription, défini
                    par année.
                </p>
            </div>

            <FraisAnnexeCreateSheet {...props} />
        </div>
    );
}
