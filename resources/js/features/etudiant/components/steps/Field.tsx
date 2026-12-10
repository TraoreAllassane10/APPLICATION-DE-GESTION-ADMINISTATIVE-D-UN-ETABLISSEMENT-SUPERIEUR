import { Label } from '@/components/ui/label';

export default function Field({
    label,
    required,
    htmlFor,
    children,
}: {
    label: string;
    required?: boolean;
    htmlFor?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-1.5">
            <Label htmlFor={htmlFor} className="text-sm">
                {label}
                {required && (
                    <span
                        className="ml-0.5 text-destructive"
                        aria-hidden="true"
                    >
                        *
                    </span>
                )}
            </Label>
            {children}
        </div>
    );
}
