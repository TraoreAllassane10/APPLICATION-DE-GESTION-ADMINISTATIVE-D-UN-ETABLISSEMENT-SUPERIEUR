import { EtudiantFormData } from '@/types';
import { ImagePlus, X } from 'lucide-react';
import { ChangeEvent, useEffect, useMemo } from 'react';

interface ImageUploaderProps {
    data: EtudiantFormData;
    setData: (d: EtudiantFormData) => void;
}

function ImageUploader({ data, setData }: ImageUploaderProps) {
    // URL temporaire pour un fichier choisi, libérée quand il change
    const urlFichier = useMemo(
        () =>
            data.photo instanceof File ? URL.createObjectURL(data.photo) : null,
        [data.photo],
    );

    useEffect(() => {
        return () => {
            if (urlFichier) URL.revokeObjectURL(urlFichier);
        };
    }, [urlFichier]);

    // Fichier choisi, sinon photo déjà enregistrée
    const preview =
        urlFichier ??
        (typeof data.photo === 'string' ? `/storage/${data.photo}` : null);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) return null;

        setData({ ...data, photo: file });
    };

    const removeImage = () => {
        setData({ ...data, photo: null });
    };

    return (
        <div className="flex flex-col items-start gap-2">
            <div className="relative">
                <input
                    id="photo-etudiant"
                    type="file"
                    accept="image/*"
                    onChange={handleChange}
                    aria-describedby="photo-etudiant-aide"
                    className="peer sr-only"
                />
                <label
                    htmlFor="photo-etudiant"
                    className="flex size-32 cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-full border-2 border-dashed border-input bg-muted/50 text-muted-foreground transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 hover:border-primary hover:bg-primary/10 hover:text-primary"
                >
                    {preview ? (
                        <img
                            src={preview}
                            alt="Photo de l'étudiant"
                            className="size-full object-cover"
                        />
                    ) : (
                        <>
                            <ImagePlus className="size-6" aria-hidden="true" />
                            <span className="text-xs font-medium">
                                Ajouter une photo
                            </span>
                        </>
                    )}
                </label>

                {preview && (
                    <button
                        type="button"
                        onClick={removeImage}
                        aria-label="Retirer la photo"
                        className="absolute top-1 right-1 flex size-7 items-center justify-center rounded-full bg-destructive text-white shadow focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 focus-visible:outline-none"
                    >
                        <X className="size-3.5" aria-hidden="true" />
                    </button>
                )}
            </div>

            <div className="flex flex-col">
                <span className="text-sm font-medium">Photo de l'étudiant</span>
                <span
                    id="photo-etudiant-aide"
                    className="text-xs text-muted-foreground"
                >
                    Taille maximale : 2 Mo
                </span>
            </div>
        </div>
    );
}

export default ImageUploader;
