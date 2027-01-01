import { Search } from 'lucide-react';
import Input from './Input';

interface BuscadorProps {
    id: string;
    value: string;
    onChange: (texto: string) => void;
    placeholder: string;
}

const Buscador = ({ id, value, onChange, placeholder }: BuscadorProps) => (
    <div className="p-3 sm:p-4 border-b border-gray-100">
        <Input
            id={id}
            type="search"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            autoComplete="off"
            leftIcon={<Search size={16} />}
        />
    </div>
);

export default Buscador;
