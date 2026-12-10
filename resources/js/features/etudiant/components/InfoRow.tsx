import { cn } from '@/lib/utils';

export default function InfoRow({
    icon: Icon,
    label,
    value,
    numerique = false,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string | null | undefined;
    numerique?: boolean;
}) {
    if (!value) return null;
    return (
        <div className="flex items-center gap-3 p-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {label}
                </p>
                <p
                    className={cn(
                        'mt-0.5 text-sm break-words text-foreground',
                        numerique && 'tabular-nums',
                    )}
                >
                    {value}
                </p>
            </div>
        </div>
    );
}
