import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button';

interface PaginacionProps {
    desde: number;
    mostrados: number;
    total: number;
    pagina: number;
    totalPaginas: number;
    onCambiar: (pagina: number) => void;
}

const Paginacion = ({ desde, mostrados, total, pagina, totalPaginas, onCambiar }: PaginacionProps) => {
    if (total === 0) return null;

    return (
        <nav
            aria-label="Paginación"
            className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-gray-100"
        >
            <p className="text-sm text-gray-500" aria-live="polite">
                {desde}–{desde + mostrados - 1} de {total}
            </p>
            {totalPaginas > 1 && (
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={pagina === 1}
                        onClick={() => onCambiar(pagina - 1)}
                        leftIcon={<ChevronLeft size={14} />}
                    >
                        Anterior
                    </Button>
                    <span className="text-sm text-gray-600 whitespace-nowrap">
                        {pagina} de {totalPaginas}
                    </span>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={pagina === totalPaginas}
                        onClick={() => onCambiar(pagina + 1)}
                        rightIcon={<ChevronRight size={14} />}
                    >
                        Siguiente
                    </Button>
                </div>
            )}
        </nav>
    );
};

export default Paginacion;
