export default function Section({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="flex flex-col gap-3">
            <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {title}
            </h2>
            <div className="divide-y overflow-hidden rounded-xl border bg-card shadow-sm">
                {children}
            </div>
        </section>
    );
}
