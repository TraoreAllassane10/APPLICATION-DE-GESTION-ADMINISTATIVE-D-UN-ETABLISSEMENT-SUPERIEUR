import UserController from '@/actions/App/Modules/Utilisateur/Controllers/UserController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { Form } from '@inertiajs/react';
import { PlusCircle } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface UtilisateurCreateSheetProps {
    roles: string[];
}

// Bouton « Ajouter un utilisateur » et panneau latéral de création
export default function UtilisateurCreateSheet({
    roles,
}: UtilisateurCreateSheetProps) {
    const [ouvert, setOuvert] = useState(false);

    return (
        <Sheet open={ouvert} onOpenChange={setOuvert}>
            <SheetTrigger asChild>
                <Button className="cursor-pointer">
                    <PlusCircle className="h-4 w-4" />
                    Ajouter un utilisateur
                </Button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Nouvel utilisateur</SheetTitle>
                    <SheetDescription>
                        Ajouter un nouvel utilisateur
                    </SheetDescription>
                </SheetHeader>

                <Form
                    {...UserController.store.form()}
                    resetOnSuccess
                    resetOnError={['password']}
                    options={{ preserveScroll: true }}
                    onSuccess={() => {
                        setOuvert(false);
                        toast.success('Utilisateur créé avec succès !');
                    }}
                    className="flex flex-1 flex-col"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid flex-1 auto-rows-min gap-6 px-4">
                                <div className="grid gap-3">
                                    <Label htmlFor="utilisateur-nom">
                                        Nom complet
                                    </Label>
                                    <Input
                                        id="utilisateur-nom"
                                        name="name"
                                        type="text"
                                        required
                                        autoFocus
                                        autoComplete="off"
                                        placeholder="Ex : Koné Awa"
                                        aria-invalid={!!errors.name}
                                    />
                                    <InputError message={errors.name} />
                                </div>

                                <div className="grid gap-3">
                                    <Label htmlFor="utilisateur-email">
                                        Email
                                    </Label>
                                    <Input
                                        id="utilisateur-email"
                                        name="email"
                                        type="email"
                                        required
                                        autoComplete="off"
                                        placeholder="nom@exemple.com"
                                        aria-invalid={!!errors.email}
                                    />
                                    <InputError message={errors.email} />
                                </div>

                                <div className="grid gap-3">
                                    <Label htmlFor="utilisateur-mot-de-passe">
                                        Mot de passe
                                    </Label>
                                    <Input
                                        id="utilisateur-mot-de-passe"
                                        name="password"
                                        type="password"
                                        required
                                        autoComplete="new-password"
                                        aria-invalid={!!errors.password}
                                    />
                                    <InputError message={errors.password} />
                                </div>

                                <div className="grid gap-3">
                                    <Label htmlFor="utilisateur-role">
                                        Rôle
                                    </Label>
                                    <NativeSelect
                                        id="utilisateur-role"
                                        name="role"
                                        className="w-full"
                                        defaultValue=""
                                        required
                                        aria-invalid={!!errors.role}
                                    >
                                        <NativeSelectOption value="" disabled>
                                            Sélectionner un rôle
                                        </NativeSelectOption>
                                        {roles.map((role) => (
                                            <NativeSelectOption
                                                key={role}
                                                value={role}
                                            >
                                                {role}
                                            </NativeSelectOption>
                                        ))}
                                    </NativeSelect>
                                    <InputError message={errors.role} />
                                </div>
                            </div>
                            <SheetFooter>
                                <Button type="submit" disabled={processing}>
                                    {processing && <Spinner />}
                                    Enregistrer
                                </Button>
                                <SheetClose asChild>
                                    <Button type="button" variant="outline">
                                        Fermer
                                    </Button>
                                </SheetClose>
                            </SheetFooter>
                        </>
                    )}
                </Form>
            </SheetContent>
        </Sheet>
    );
}
