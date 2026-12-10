import { Inscription } from '@/features/inscription/types/inscription.types';
import { RepartitionNiveau } from '../types/dashboard.types';
import DernieresInscriptionCard from './DernieresInscriptionCard';
import RepartitionNiveauCard from './RepartitionNiveauCard';

interface DashbaordScolariteProps {
    repartitionNiveaux: RepartitionNiveau[];
    dernieres_inscriptions: Inscription[];
}

const DashbaordScolarite = ({
    dernieres_inscriptions,
    repartitionNiveaux,
}: DashbaordScolariteProps) => {
    return (
        <div className="space-y-6">
            {/* ── Financial & Academic Repartition ──────────────────── */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Repartition par niveau */}
                <RepartitionNiveauCard
                    repartitionNiveaux={repartitionNiveaux}
                    afficherDetails
                />

                {/* Dernières inscriptions */}
                <DernieresInscriptionCard
                    dernieres_inscriptions={dernieres_inscriptions}
                />
            </div>
        </div>
    );
};

export default DashbaordScolarite;
