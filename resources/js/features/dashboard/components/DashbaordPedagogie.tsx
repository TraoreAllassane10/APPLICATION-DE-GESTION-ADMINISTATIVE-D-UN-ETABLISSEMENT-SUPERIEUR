import { RepartitionNiveau } from '../types/dashboard.types';
import RepartitionNiveauCard from './RepartitionNiveauCard';

interface DashbaordPedagogieProps {
    repartitionNiveaux: RepartitionNiveau[];
}

const DashbaordPedagogie = ({
    repartitionNiveaux,
}: DashbaordPedagogieProps) => {
    return (
        <div className="space-y-6">
            {/* Repartition par niveau */}
            <RepartitionNiveauCard repartitionNiveaux={repartitionNiveaux} />
        </div>
    );
};

export default DashbaordPedagogie;
