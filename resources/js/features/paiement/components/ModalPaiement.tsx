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
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import { Spinner } from '@/components/ui/spinner';
import { Auth } from '@/types';
import { fmt } from '@/utils/util';
import { Form, usePage } from '@inertiajs/react';
import dayjs from 'dayjs';
import { Info } from 'lucide-react';
import toast from 'react-hot-toast';
import { METHODES_PAIEMENT } from '../helpers/methodePaiement';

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
    const { auth } = usePage<{ auth: Auth }>().props;

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="gap-0 p-0 sm:max-w-xl">
                <DialogHeader className="border-b px-6 pt-6 pb-4 text-left">
                    <DialogTitle className="text-lg">
                        Enregistrer un paiement
                    </DialogTitle>
                    <DialogDescription>
                        Reste à payer actuel :{' '}
                        <strong className="text-destructive tabular-nums">
                            {fmt(resteAPayer)}
                        </strong>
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
                    className="flex flex-col gap-5 p-6"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="montant">
                                        Montant (FCFA)
                                    </Label>
                                    <Input
                                        id="montant"
                                        name="montant"
                                        type="number"
                                        inputMode="numeric"
                                        min={1}
                                        max={
                                            resteAPayer > 0
                                                ? resteAPayer
                                                : undefined
                                        }
                                        step={1}
                                        placeholder={`Ex : ${resteAPayer > 0 ? resteAPayer : 50000}`}
                                        className="tabular-nums"
                                        required
                                        autoFocus
                                        aria-invalid={!!errors.montant}
                                    />
                                    <InputError message={errors.montant} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="date_paiement">
                                        Date du paiement
                                    </Label>
                                    <Input
                                        id="date_paiement"
                                        name="date_paiement"
                                        type="date"
                                        defaultValue={dayjs().format(
                                            'YYYY-MM-DD',
                                        )}
                                        className="tabular-nums"
                                        required
                                        aria-invalid={!!errors.date_paiement}
                                    />
                                    <InputError
                                        message={errors.date_paiement}
                                    />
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
                                        className="tabular-nums"
                                        required
                                        aria-invalid={!!errors.reference}
                                    />
                                    <InputError message={errors.reference} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="methode_paiement">
                                        Méthode de paiement
                                    </Label>
                                    <NativeSelect
                                        id="methode_paiement"
                                        name="methode_paiement"
                                        defaultValue={METHODES_PAIEMENT[0]}
                                        required
                                        aria-invalid={!!errors.methode_paiement}
                                    >
                                        {METHODES_PAIEMENT.map((methode) => (
                                            <NativeSelectOption
                                                key={methode}
                                                value={methode}
                                            >
                                                {methode}
                                            </NativeSelectOption>
                                        ))}
                                    </NativeSelect>
                                    <InputError
                                        message={errors.methode_paiement}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-2 rounded-md bg-blue-50 px-3 py-2 text-sm text-blue-800 dark:bg-blue-500/15 dark:text-blue-300">
                                <Info
                                    className="size-4 shrink-0"
                                    aria-hidden="true"
                                />
                                <span>
                                    Le paiement sera enregistré à votre nom
                                    {auth.user?.name
                                        ? ` (${auth.user.name})`
                                        : ''}
                                    .
                                </span>
                            </div>

                            <DialogFooter className="border-t pt-4">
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
                                    {processing && <Spinner />}
                                    Enregistrer
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
