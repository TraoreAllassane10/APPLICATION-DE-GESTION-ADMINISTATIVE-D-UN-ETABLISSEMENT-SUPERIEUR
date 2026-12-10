import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';
import { Fragment } from 'react';
import { Step } from '../EtudiantForm';

export default function Stepper({
    current,
    steps,
}: {
    current: number;
    steps: Step[];
}) {
    return (
        <nav
            aria-label="Étapes d'enregistrement"
            className="flex items-center justify-center py-2"
        >
            <ol className="flex w-full max-w-2xl items-center">
                {steps.map((s, i) => {
                    const done = current > s.id;
                    const active = current === s.id;
                    const Icon = s.icon;

                    return (
                        <Fragment key={s.id}>
                            <li
                                className="flex shrink-0 flex-col items-center gap-1.5"
                                aria-current={active ? 'step' : undefined}
                            >
                                <span
                                    className={cn(
                                        'flex size-11 items-center justify-center rounded-full transition-all duration-300',
                                        active &&
                                            'bg-primary text-primary-foreground ring-4 ring-primary/15',
                                        done &&
                                            'bg-primary text-primary-foreground',
                                        !done &&
                                            !active &&
                                            'border border-border bg-card text-muted-foreground',
                                    )}
                                >
                                    {done ? (
                                        <Check
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Icon
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    )}
                                </span>
                                <span
                                    className={cn(
                                        'text-xs font-medium sm:text-sm',
                                        active && 'text-primary',
                                        done && 'text-foreground',
                                        !done &&
                                            !active &&
                                            'text-muted-foreground',
                                    )}
                                >
                                    {s.label}
                                    {done && (
                                        <span className="sr-only">
                                            {' '}
                                            (terminée)
                                        </span>
                                    )}
                                </span>
                            </li>

                            {i < steps.length - 1 && (
                                <li
                                    aria-hidden="true"
                                    className={cn(
                                        'mx-2 mb-6 h-px flex-1 transition-colors sm:mx-4',
                                        done ? 'bg-primary' : 'bg-border',
                                    )}
                                />
                            )}
                        </Fragment>
                    );
                })}
            </ol>
        </nav>
    );
}
