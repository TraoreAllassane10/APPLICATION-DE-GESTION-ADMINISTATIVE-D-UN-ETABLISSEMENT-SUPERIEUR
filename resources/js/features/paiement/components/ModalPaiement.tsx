import PaiementController from '@/actions/App/Modules/Paiement/Controllers/PaiementController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { fmt } from '@/utils/util';
import { Form } from '@inertiajs/react';
import dayjs from 'dayjs';
import { CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ModalPaiement({
    open,
    onClose,
    resteAPayer,
    inscriptionId,
}: {
    open: boolean;
    onClose: () => void;
    resteAPayer: number;
    inscriptionId: number;
}) {
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Enregistrer un paiement</DialogTitle>
                    <DialogDescription>
                        Le paiement sera enregistré à votre nom.
                    </DialogDescription>
                </DialogHeader>

                <Form
                    {...PaiementController.store.form(inscriptionId)}
                    options={{ preserveScroll: true, preserveState: true }}
                    resetOnSuccess
                    onSuccess={() => {
                        onClose();
                        toast.success('Paiement enregistré avec succès');
                    }}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="flex justify-between rounded-lg bg-muted/50 p-3 text-sm">
                                <span className="text-muted-foreground">
                                    Reste à payer
                                </span>
                                <span className="font-bold text-rose-600">
                                    {fmt(resteAPayer)}
                                </span>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="date_paiement">
                                    Date du paiement
                                </Label>
                                <Input
                                    id="date_paiement"
                                    name="date_paiement"
                                    type="date"
                                    defaultValue={dayjs().format('YYYY-MM-DD')}
                                    required
                                    aria-invalid={!!errors.date_paiement}
                                />
                                <InputError message={errors.date_paiement} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="reference">
                                    Référence du paiement
                                </Label>
                                <Input
                                    id="reference"
                                    name="reference"
                                    type="text"
                                    placeholder="Ex : REF-2254582154"
                                    maxLength={100}
                                    required
                                    aria-invalid={!!errors.reference}
                                />
                                <InputError message={errors.reference} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="methode_paiement">
                                    Méthode de paiement
                                </Label>
                                <Input
                                    id="methode_paiement"
                                    name="methode_paiement"
                                    type="text"
                                    placeholder="Ex : Wave"
                                    maxLength={50}
                                    required
                                    aria-invalid={!!errors.methode_paiement}
                                />
                                <InputError message={errors.methode_paiement} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="montant">Montant (FCFA)</Label>
                                <Input
                                    id="montant"
                                    name="montant"
                                    type="number"
                                    inputMode="numeric"
                                    min={1}
                                    step={1}
                                    placeholder="Ex : 50 000"
                                    required
                                    aria-invalid={!!errors.montant}
                                />
                                <InputError message={errors.montant} />
                            </div>

                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={onClose}
                                >
                                    Annuler
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={processing || resteAPayer <= 0}
                                    className="gap-2"
                                >
                                    {processing ? (
                                        <Spinner />
                                    ) : (
                                        <CheckCircle2 className="h-4 w-4" />
                                    )}
                                    Confirmer
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
