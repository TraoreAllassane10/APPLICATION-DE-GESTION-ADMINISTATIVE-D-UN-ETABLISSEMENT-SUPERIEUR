import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { EtudiantFormData } from '../../types/etudiant.types';

type StrKey = keyof EtudiantFormData;

function SelectInput({
    field,
    data,
    setData,
    options,
    placeholder,
    id,
}: {
    field: StrKey;
    data: EtudiantFormData;
    setData: (d: EtudiantFormData) => void;
    options: string[];
    placeholder?: string;
    id?: string;
}) {
    return (
        <Select
            value={(data[field] as string) ?? ''}
            onValueChange={(v) => setData({ ...data, [field]: v || null })}
        >
            <SelectTrigger id={id} className="w-full">
                <SelectValue placeholder={placeholder ?? 'Sélectionner…'} />
            </SelectTrigger>
            <SelectContent>
                {options.map((o) => (
                    <SelectItem key={o} value={o}>
                        {o}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

export default SelectInput;
