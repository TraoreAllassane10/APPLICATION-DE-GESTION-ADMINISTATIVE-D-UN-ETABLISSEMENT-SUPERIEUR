export default function ActionBadgeHistorique({
    action,
    getActionConfig,
}: {
    action: string;
    getActionConfig: any;
}) {
    const { className, dotClass } = getActionConfig(action);
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${className}`}
        >
            <span
                className={`size-1.5 rounded-full ${dotClass}`}
                aria-hidden="true"
            />
            {action}
        </span>
    );
}
