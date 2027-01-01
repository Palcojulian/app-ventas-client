import type { ReactNode } from 'react';

interface DatosListaProps {
    datos: { etiqueta: string; valor: ReactNode }[];
}

const DatosLista = ({ datos }: DatosListaProps) => (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
        {datos.map(({ etiqueta, valor }) => (
            <div key={etiqueta} className="min-w-0">
                <dt className="text-xs text-gray-500">{etiqueta}</dt>
                <dd className="mt-0.5 text-sm font-medium text-gray-900 break-words">{valor || '-'}</dd>
            </div>
        ))}
    </dl>
);

export default DatosLista;
