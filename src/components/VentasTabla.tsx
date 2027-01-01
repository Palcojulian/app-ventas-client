import { useMemo, useState } from 'react';
import { isAxiosError } from 'axios';
import { useUpdateVenta, useVentas } from '../hooks/useVenta';
import type { EstadoVenta, Venta } from '../types/venta.types';
import VentaAcciones from './VentaAcciones';
import VentaDetalleModal from './VentaDetalleModal';
import { useTabla } from '../hooks/useTabla';
import { dinero } from '../utils/formato';
import Badge from './ui/Badge';
import { estadoToVariant } from './ui/badge-helpers';
import Buscador from './ui/Buscador';
import EmptyState from './ui/EmptyState';
import Paginacion from './ui/Paginacion';
import { ConfirmModal } from './ui/Modal';
import { useToast } from './ui/useToast';

interface CambioEstado {
    venta: Venta;
    estado: EstadoVenta;
}

const descripcionCambio = ({ venta, estado }: CambioEstado) => {
    if (estado === 'completado') {
        return `Lo vendido en ${venta.numero_factura} se descontará de la cantidad disponible.`;
    }

    return venta.estado === 'completado'
        ? `${venta.numero_factura} quedará cancelada y sus productos volverán a estar disponibles.`
        : `${venta.numero_factura} quedará cancelada. La cantidad disponible no cambia.`;
};

const textoBusqueda = ({ id, numero_factura, cliente, usuario_sistema, estado, created_at }: Venta) =>
    [id, numero_factura, cliente, usuario_sistema, estado, new Date(created_at).toLocaleDateString()].join(' ');

const VentasTabla = () => {
    const { data: ventas, isLoading } = useVentas();
    const recientes = useMemo(() => ventas && [...ventas].sort((a, b) => b.id - a.id), [ventas]);
    const tabla = useTabla(recientes, textoBusqueda);
    const { update, isLoading: actualizando } = useUpdateVenta();
    const toast = useToast();
    const [detalle, setDetalle] = useState<Venta | null>(null);
    const [cambio, setCambio] = useState<CambioEstado | null>(null);

    const completar = cambio?.estado === 'completado';

    const handleCambiarEstado = (venta: Venta, estado: EstadoVenta) => setCambio({ venta, estado });

    const handleConfirmar = () => {
        if (!cambio) return;

        const { venta, estado } = cambio;

        update(
            { id: venta.id, payload: { estado } },
            {
                onSuccess: () =>
                    toast.success(
                        `Venta ${venta.numero_factura} ${estado === 'completado' ? 'completada' : 'anulada'}`,
                    ),
                onError: (error) =>
                    toast.error(
                        (isAxiosError<{ message?: string }>(error) && error.response?.data?.message) ||
                            'No se pudo actualizar la venta. Intenta de nuevo.',
                    ),
                onSettled: () => setCambio(null),
            },
        );
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 w-full overflow-hidden">
            <Buscador
                id="buscar_ventas"
                value={tabla.busqueda}
                onChange={tabla.setBusqueda}
                placeholder="Buscar por factura, cliente, vendedor, estado o fecha"
            />

            <div className="hidden sm:block overflow-x-auto scrollbar-thin">
                <table className="w-full min-w-[620px]">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden xl:table-cell">ID</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">N° Factura</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden xl:table-cell">Vendedor</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden xl:table-cell">Fecha</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {isLoading
                            ? Array.from({ length: 4 }).map((_, i) => (
                                  <tr key={`skel-${i}`}>
                                      {Array.from({ length: 8 }).map((__, j) => (
                                          <td key={j} className="px-4 py-3">
                                              <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                                          </td>
                                      ))}
                                  </tr>
                              ))
                            : tabla.visibles.length > 0
                              ? tabla.visibles.map((venta) => (
                                    <tr key={venta.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3 text-sm text-gray-500 hidden xl:table-cell">{venta.id}</td>
                                        <td className="px-4 py-3 text-sm font-mono font-medium text-gray-900 whitespace-nowrap">
                                            {venta.numero_factura}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-700 truncate max-w-[200px]">
                                            {venta.cliente}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600 hidden xl:table-cell">
                                            {venta.usuario_sistema}
                                        </td>
                                        <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                                            {dinero(venta.total)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge variant={estadoToVariant(venta.estado)}>
                                                {venta.estado}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-500 hidden xl:table-cell">
                                            {new Date(venta.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3">
                                            <VentaAcciones
                                                venta={venta}
                                                onVer={setDetalle}
                                                onCambiarEstado={handleCambiarEstado}
                                            />
                                        </td>
                                    </tr>
                                ))
                              : (
                                    <tr>
                                        <td colSpan={8} className="px-4 py-10">
                                            <EmptyState
                                                title={tabla.buscando ? 'Sin resultados' : 'Sin ventas registradas'}
                                                description={
                                                    tabla.buscando
                                                        ? 'Prueba con otras palabras.'
                                                        : 'Cuando registres una venta aparecerá aquí.'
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
                    tabla.visibles.map((venta) => (
                        <div key={venta.id} className="p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h4 className="text-sm font-semibold text-gray-900 font-mono">
                                            {venta.numero_factura}
                                        </h4>
                                        <Badge variant={estadoToVariant(venta.estado)}>
                                            {venta.estado}
                                        </Badge>
                                    </div>
                                    <p className="mt-0.5 text-xs text-gray-500 truncate">
                                        Cliente: {venta.cliente}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Vendedor: {venta.usuario_sistema}
                                    </p>
                                    <div className="mt-2 flex items-center justify-between">
                                        <span className="text-xs text-gray-500">
                                            {new Date(venta.created_at).toLocaleDateString()}
                                        </span>
                                        <span className="text-base font-bold text-indigo-700">
                                            {dinero(venta.total)}
                                        </span>
                                    </div>
                                    <div className="mt-3">
                                        <VentaAcciones
                                                venta={venta}
                                                onVer={setDetalle}
                                                onCambiarEstado={handleCambiarEstado}
                                            />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <EmptyState
                        title={tabla.buscando ? 'Sin resultados' : 'Sin ventas registradas'}
                        description={
                            tabla.buscando
                                ? 'Prueba con otras palabras.'
                                : 'Cuando registres una venta aparecerá aquí.'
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

            {detalle && <VentaDetalleModal venta={detalle} onClose={() => setDetalle(null)} />}

            <ConfirmModal
                open={cambio !== null}
                onClose={() => setCambio(null)}
                onConfirm={handleConfirmar}
                title={completar ? 'Completar venta' : 'Anular venta'}
                description={cambio ? descripcionCambio(cambio) : undefined}
                confirmText={completar ? 'Completar venta' : 'Anular venta'}
                cancelText="Volver"
                variant={completar ? 'primary' : 'danger'}
                loading={actualizando}
            />
        </div>
    );
};

export default VentasTabla;
