import { useMemo, useState } from 'react';
import { sinAcentos } from '../utils/formato';

const POR_PAGINA = 10;

/**
 * Buscador y paginación de una tabla. `textoDe` devuelve el texto donde se busca en cada fila;
 * debe declararse fuera del componente para que no cambie en cada render.
 */
export const useTabla = <T>(filas: T[] | undefined, textoDe: (fila: T) => string) => {
    const [busqueda, setBusqueda] = useState('');
    const [paginaElegida, setPagina] = useState(1);

    const encontradas = useMemo(() => {
        const palabras = sinAcentos(busqueda).split(/\s+/).filter(Boolean);
        if (!filas || palabras.length === 0) return filas ?? [];

        return filas.filter((fila) => {
            const texto = sinAcentos(textoDe(fila));
            return palabras.every((palabra) => texto.includes(palabra));
        });
    }, [filas, busqueda, textoDe]);

    const totalPaginas = Math.max(1, Math.ceil(encontradas.length / POR_PAGINA));
    const pagina = Math.min(paginaElegida, totalPaginas);
    const inicio = (pagina - 1) * POR_PAGINA;

    return {
        visibles: encontradas.slice(inicio, inicio + POR_PAGINA),
        desde: inicio + 1,
        total: encontradas.length,
        pagina,
        totalPaginas,
        setPagina,
        busqueda,
        setBusqueda: (texto: string) => {
            setBusqueda(texto);
            setPagina(1);
        },
        buscando: busqueda.trim() !== '',
    };
};
