import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import ModalPaiement from '@/features/paiement/components/ModalPaiement';
import PaiementDeleteDialog, {
    PaiementASupprimer,
} from '@/features/paiement/components/PaiementDeleteDialog';
import { couleurMethode } from '@/features/paiement/helpers/methodePaiement';
import { cn } from '@/lib/utils';
import { recu } from '@/routes/paiements';
import { formatDate } from '@/utils/date';
import { fmt } from '@/utils/util';
import { Download, Plus, Receipt, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Inscription } from '../../types/inscription.types';

export default function TabFinancier({ ins }: { ins: Inscription }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [paiementASupprimer, setPaiementASupprimer] =
        useState<PaiementASupprimer | null>(null);

    const total = Number(ins.montant_total ?? 0);
    const paye = Number(ins.total_paiements ?? 0);
    const reste = Math.max(0, total - paye);
    const solde = total > 0 && paye >= total;
    const progression =
        total > 0 ? Math.min(100, Math.round((paye / total) * 100)) : 0;
    const nbVersements = ins.paiements?.length ?? 0;

    return (
        <div className="flex flex-col gap-6">
            {/* Cartes financières */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <article className="flex flex-col gap-1 rounded-xl border bg-card p-6 shadow-sm">
                    <span className="text-sm font-medium text-muted-foreground">
                        Total à payer
                    </span>
                    <span className="text-2xl font-bold text-chart-3 tabular-nums dark:text-foreground">
                        {fmt(total)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        Scolarité + frais annexes
                    </span>
                </article>
                <article className="flex flex-col gap-1 rounded-xl border bg-card p-6 shadow-sm">
                    <span className="text-sm font-medium text-muted-foreground">
                        Montant payé
                    </span>
                    <span className="text-2xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                        {fmt(paye)}
                    </span>
                    <span className="text-xs text-emerald-700 dark:text-emerald-400">
                        {nbVersements} versement{nbVersements > 1 ? 's' : ''}{' '}
                        enregistré{nbVersements > 1 ? 's' : ''}
                    </span>
                </article>
                <article className="flex flex-col gap-1 rounded-xl border bg-card p-6 shadow-sm">
                    <span className="text-sm font-medium text-muted-foreground">
                        Reste à payer
                    </span>
                    <span
                        className={cn(
                            'text-2xl font-bold tabular-nums',
                            solde
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-destructive',
                        )}
                    >
                        {fmt(reste)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {solde ? 'Inscription soldée' : 'Paiement en cours'}
                    </span>
                </article>
            </div>

            {/* Progression du règlement */}
            <div className="flex flex-col gap-2 rounded-xl border bg-card p-4 shadow-sm">
                <div className="flex items-center justify-between">
                    <span
                        id="progression-reglement"
                        className="text-sm font-medium"
                    >
                        Progression du règlement
                    </span>
                    <span className="text-sm font-semibold text-chart-3 tabular-nums dark:text-foreground">
                        {progression} %
                    </span>
                </div>
                <div
                    role="progressbar"
                    aria-labelledby="progression-reglement"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progression}
                    className="h-3 w-full overflow-hidden rounded-full bg-muted"
                >
                    <div
                        className="h-full rounded-full bg-emerald-600 transition-[width]"
                        style={{ width: `${progression}%` }}
                    />
                </div>
            </div>

            {/* Historique des paiements */}
            <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold">
                            Historique des paiements
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Versements effectués pour l'inscription{' '}
                            {ins.annee?.libelle}
                        </p>
                    </div>
                    {!solde && (
                        <Button onClick={() => setModalOpen(true)}>
                            <Plus aria-hidden="true" />
                            Ajouter un paiement
                        </Button>
                    )}
                </div>

                {nbVersements === 0 ? (
                    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
                        <Receipt
                            className="size-8 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <p className="text-sm font-medium">
                            Aucun paiement enregistré
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Les versements apparaîtront ici dès le premier
                            encaissement.
                        </p>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/60 hover:bg-muted/60">
                                <TableHead className="px-5 py-3">
                                    Référence
                                </TableHead>
                                <TableHead className="px-5 py-3">
                                    Date
                                </TableHead>
                                <TableHead className="px-5 py-3">
                                    Mode de paiement
                                </TableHead>
                                <TableHead className="px-5 py-3 text-right">
                                    Montant
                                </TableHead>
                                <TableHead className="px-5 py-3">
                                    Receveur
                                </TableHead>
                                <TableHead className="px-5 py-3 text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {ins.paiements.map((p) => (
                                <TableRow key={p.id}>
                                    <TableCell className="px-5 py-3 tabular-nums">
                                        {p.reference}
                                    </TableCell>
                                    <TableCell className="px-5 py-3 text-muted-foreground tabular-nums">
                                        {p.date_paiement
                                            ? formatDate(
                                                  new Date(p.date_paiement),
                                              )
                                            : '—'}
                                    </TableCell>
                                    <TableCell className="px-5 py-3">
                                        <span
                                            className={cn(
                                                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
                                                couleurMethode(
                                                    p.methode_paiement ?? '',
                                                ),
                                            )}
                                        >
                                            {p.methode_paiement || '—'}
                                        </span>
                                    </TableCell>
                                    <TableCell className="px-5 py-3 text-right font-medium tabular-nums">
                                        {fmt(p.montant)}
                                    </TableCell>
                                    <TableCell className="px-5 py-3">
                                        {p.nom_receveur || '—'}
                                    </TableCell>
                                    <TableCell className="px-5 py-3 text-right">
                                        <div className="inline-flex items-center gap-1">
                                            <Button
                                                asChild
                                                variant="outline"
                                                size="sm"
                                                className="h-8 gap-1.5"
                                            >
                                                <a
                                                    href={recu(p.id).url}
                                                    target="_blank"
                                                    rel="noopener"
                                                    aria-label={`Télécharger le reçu ${p.reference}`}
                                                >
                                                    <Download
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                    Reçu
                                                </a>
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                aria-label={`Supprimer le paiement ${p.reference}`}
                                                title="Supprimer le paiement"
                                                onClick={() =>
                                                    setPaiementASupprimer({
                                                        id: p.id,
                                                        reference: p.reference,
                                                        montant: p.montant,
                                                    })
                                                }
                                            >
                                                <Trash2
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </section>

            <ModalPaiement
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                resteAPayer={reste}
                inscriptionId={ins.id}
            />

            <PaiementDeleteDialog
                paiement={paiementASupprimer}
                onFermer={() => setPaiementASupprimer(null)}
            />
        </div>
    );
}
