import { useCompras } from '../hooks/useCompra';
import type { Compra } from '../types/compra.types';
import { useTabla } from '../hooks/useTabla';
import { dinero } from '../utils/formato';
import Badge from './ui/Badge';
import { estadoToVariant } from './ui/badge-helpers';
import Buscador from './ui/Buscador';
import EmptyState from './ui/EmptyState';
import Paginacion from './ui/Paginacion';

const textoBusqueda = ({ id, proveedor, contacto, telefono, estado, created_at }: Compra) =>
    [id, proveedor, contacto, telefono, estado, new Date(created_at).toLocaleDateString()].join(' ');

const ComprasTabla = () => {
    const { data: compras, isLoading } = useCompras();
    const tabla = useTabla(compras, textoBusqueda);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 w-full overflow-hidden">
            <Buscador
                id="buscar_compras"
                value={tabla.busqueda}
                onChange={tabla.setBusqueda}
                placeholder="Buscar por proveedor, estado o fecha"
            />

            <div className="hidden sm:block overflow-x-auto scrollbar-thin">
                <table className="w-full min-w-[700px]">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Proveedor</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Contacto</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Teléfono</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Fecha</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {isLoading
                            ? Array.from({ length: 4 }).map((_, i) => (
                                  <tr key={`skel-${i}`}>
                                      {Array.from({ length: 7 }).map((__, j) => (
                                          <td key={j} className="px-4 py-3">
                                              <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                                          </td>
                                      ))}
                                  </tr>
                              ))
                            : tabla.visibles.length > 0
                              ? tabla.visibles.map((compra) => (
                                    <tr key={compra.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3 text-sm text-gray-500">{compra.id}</td>
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900 truncate max-w-[200px]">
                                            {compra.proveedor ?? '-'}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600 hidden lg:table-cell">
                                            {compra.contacto ?? '-'}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600 hidden lg:table-cell">
                                            {compra.telefono ?? '-'}
                                        </td>
                                        <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                                            {dinero(compra.total)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge variant={estadoToVariant(compra.estado)}>
                                                {compra.estado}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-500 hidden md:table-cell">
                                            {new Date(compra.created_at).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))
                              : (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-10">
                                            <EmptyState
                                                title={tabla.buscando ? 'Sin resultados' : 'Sin compras registradas'}
                                                description={
                                                    tabla.buscando
                                                        ? 'Prueba con otras palabras.'
                                                        : 'Cuando registres una compra aparecerá aquí.'
                                                }
                                            />
                                        </td>
                                    </tr>
                                )}
                    </tbody>
                </table>
            </div>

            <div className="sm:hidden divide-y divide-gray-100">
                {isLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                        <div key={`skel-${i}`} className="p-4 space-y-2">
                            <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3" />
                            <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2" />
                        </div>
                    ))
                ) : tabla.visibles.length > 0 ? (
                    tabla.visibles.map((compra) => (
                        <div key={compra.id} className="p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h4 className="text-sm font-semibold text-gray-900 truncate">
                                            {compra.proveedor ?? 'Sin proveedor'}
                                        </h4>
                                        <Badge variant={estadoToVariant(compra.estado)}>
                                            {compra.estado}
                                        </Badge>
                                    </div>
                                    <p className="mt-0.5 text-xs text-gray-500">
                                        #{compra.id} · {compra.contacto ?? '-'}
                                    </p>
                                    <p className="text-xs text-gray-500">{compra.telefono ?? '-'}</p>
                                    <div className="mt-2 flex items-center justify-between">
                                        <span className="text-xs text-gray-500">
                                            {new Date(compra.created_at).toLocaleDateString()}
                                        </span>
                                        <span className="text-base font-bold text-indigo-700">
                                            {dinero(compra.total)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <EmptyState
                        title={tabla.buscando ? 'Sin resultados' : 'Sin compras registradas'}
                        description={
                            tabla.buscando
                                ? 'Prueba con otras palabras.'
                                : 'Cuando registres una compra aparecerá aquí.'
                        }
                    />
                )}
            </div>

            <Paginacion
                desde={tabla.desde}
                mostrados={tabla.visibles.length}
                total={tabla.total}
                pagina={tabla.pagina}
                totalPaginas={tabla.totalPaginas}
                onCambiar={tabla.setPagina}
            />
        </div>
    );
};

export default ComprasTabla;
