import { Input } from '@/components/ui/input';
import { EtudiantFormData } from '../../types/etudiant.types';

type StrKey = keyof EtudiantFormData;

export default function TextInput({
    field,
    data,
    setData,
    placeholder,
    type = 'text',
    disabled,
    id,
    required,
}: {
    field: StrKey;
    data: EtudiantFormData;
    setData: (d: EtudiantFormData) => void;
    placeholder?: string;
    type?: string;
    disabled?: boolean;
    id?: string;
    required?: boolean;
}) {
    return (
        <Input
            id={id}
            type={type}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            aria-required={required || undefined}
            value={(data[field] as string) ?? ''}
            onChange={(e) =>
                setData({ ...data, [field]: e.target.value || null })
            }
        />
    );
}
