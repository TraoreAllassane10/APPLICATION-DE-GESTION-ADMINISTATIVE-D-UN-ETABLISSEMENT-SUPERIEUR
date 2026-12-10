import Logo from '@/assets/logo.jpg';
import { home } from '@/routes';
import { Link } from '@inertiajs/react';
import { type PropsWithChildren } from 'react';

interface AuthLayoutProps {
    title?: string;
    description?: string;
}

export default function AuthSplitLayout({
    children,
    title,
    description,
}: PropsWithChildren<AuthLayoutProps>) {
    return (
        <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
            {/* Panneau gauche : identité de l'institut */}
            <section className="hidden flex-col justify-between bg-chart-3 p-12 text-white lg:flex">
                <Link href={home()} className="flex items-center gap-4">
                    <img
                        src={Logo}
                        alt="Logo INEC Daloa"
                        className="size-14 rounded-full object-cover ring-2 ring-white/20"
                    />
                    <div>
                        <p className="text-xl font-semibold">INEC Daloa</p>
                        <p className="text-sm text-[#94ACD3]">
                            Institut National d'Intelligence Numérique,
                            Économique et Commerciale
                        </p>
                    </div>
                </Link>

                <div className="my-auto flex max-w-lg flex-col items-start gap-8 py-12">
                    <svg
                        viewBox="0 0 280 180"
                        className="h-auto w-64"
                        fill="none"
                        aria-hidden="true"
                    >
                        <rect
                            x="16"
                            y="20"
                            width="248"
                            height="140"
                            rx="12"
                            stroke="#94ACD3"
                            strokeWidth="1.5"
                            strokeOpacity="0.35"
                        />
                        <circle
                            cx="140"
                            cy="90"
                            r="46"
                            stroke="#F29F05"
                            strokeWidth="2"
                            strokeOpacity="0.85"
                        />
                        <ellipse
                            cx="140"
                            cy="90"
                            rx="22"
                            ry="46"
                            stroke="#94ACD3"
                            strokeWidth="1.5"
                            strokeOpacity="0.6"
                        />
                        <line
                            x1="94"
                            y1="90"
                            x2="186"
                            y2="90"
                            stroke="#94ACD3"
                            strokeWidth="1.5"
                            strokeOpacity="0.6"
                        />
                        <circle cx="176" cy="58" r="6" fill="#B3121F" />
                    </svg>

                    <div className="flex flex-col gap-3">
                        <h1 className="text-4xl leading-tight font-bold tracking-tight text-balance">
                            Votre connexion au monde de l'intelligence
                        </h1>
                        <p className="text-base text-pretty text-[#94ACD3]">
                            Plateforme de gestion académique, administrative et
                            financière de INEC DALOA.
                        </p>
                    </div>
                </div>

                <p className="text-sm text-[#94ACD3]">
                    © {new Date().getFullYear()} INEC Daloa — Espace de gestion
                    interne
                </p>
            </section>

            {/* Panneau droit : formulaire */}
            <section className="flex flex-col items-center justify-center gap-6 bg-muted p-6 sm:p-12">
                <Link
                    href={home()}
                    className="flex items-center gap-3 lg:hidden"
                >
                    <img
                        src={Logo}
                        alt="Logo INEC Daloa"
                        className="size-12 rounded-full object-cover"
                    />
                    <span className="text-lg font-semibold text-chart-3 dark:text-foreground">
                        INEC Daloa
                    </span>
                </Link>

                <div className="flex w-full max-w-md flex-col gap-8 rounded-xl border bg-card p-8 shadow-sm sm:p-10">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                            {title}
                        </h2>
                        {description && (
                            <p className="mt-1 text-sm text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                    {children}
                </div>
            </section>
        </div>
    );
}
