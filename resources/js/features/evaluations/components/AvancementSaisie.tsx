import { Badge } from '@/components/ui/badge';

interface AvancementSaisieProps {
    saisies: number;
    attendues: number;
}

/** Notes saisies d'une évaluation : vert si complet, contour si partiel, tiret si aucune note attendue */
const AvancementSaisie = ({ saisies, attendues }: AvancementSaisieProps) => {
    if (attendues === 0) {
        return <span className="text-sm text-muted-foreground">—</span>;
    }

    const complet = saisies >= attendues;

    return (
        <Badge
            variant={complet ? 'default' : 'outline'}
            className={
                complet
                    ? 'bg-emerald-600 text-white tabular-nums'
                    : 'tabular-nums'
            }
        >
            {saisies} / {attendues}
        </Badge>
    );
};

export default AvancementSaisie;
