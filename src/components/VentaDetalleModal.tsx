import { useVentaItems } from '../hooks/useVenta';
import { METODOS_PAGO } from '../types/venta.types';
import type { Venta } from '../types/venta.types';
import { dinero } from '../utils/formato';
import Badge from './ui/Badge';
import { estadoToVariant } from './ui/badge-helpers';
import Button from './ui/Button';
import DatosLista from './ui/DatosLista';
import Modal from './ui/Modal';
import Skeleton from './ui/Skeleton';

interface VentaDetalleModalProps {
    venta: Venta;
    onClose: () => void;
}

const VentaDetalleModal = ({ venta, onClose }: VentaDetalleModalProps) => {
    const { data: items, isPending, isError, refetch } = useVentaItems(venta.id);
    const metodoPago = METODOS_PAGO.find((metodo) => metodo.value === venta.metodo_pago)?.label;

    return (
        <Modal open onClose={onClose} title={`Venta ${venta.numero_factura}`} size="lg">
            <DatosLista
                datos={[
                    { etiqueta: 'Cliente', valor: venta.cliente },
                    { etiqueta: 'Vendedor', valor: venta.usuario_sistema },
                    { etiqueta: 'Fecha', valor: new Date(venta.created_at).toLocaleString('es-CO') },
                    { etiqueta: 'Método de pago', valor: metodoPago ?? venta.metodo_pago },
                    {
                        etiqueta: 'Estado',
                        valor: <Badge variant={estadoToVariant(venta.estado)}>{venta.estado}</Badge>,
                    },
                ]}
            />

            <h4 className="mt-5 mb-2 text-sm font-semibold text-gray-900">Productos vendidos</h4>

            {isPending && <Skeleton className="h-16 w-full" />}

            {isError && (
                <div role="alert" className="flex items-center justify-between gap-3 text-sm text-red-700">
                    No se pudieron cargar los productos.
                    <Button variant="outline" size="sm" onClick={() => refetch()}>
                        Reintentar
                    </Button>
                </div>
            )}

            {items && (
                <ul className="divide-y divide-gray-100 border-y border-gray-100">
                    {items.map((item) => (
                        <li key={item.id} className="flex items-start justify-between gap-3 py-2.5">
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-gray-900 break-words">{item.producto}</p>
                                <p className="text-xs text-gray-500">
                                    {item.cantidad} × {dinero(item.precio_unitario)}
                                </p>
                            </div>
                            <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                                {dinero(item.cantidad * item.precio_unitario)}
                            </span>
                        </li>
                    ))}
                </ul>
            )}

            <dl className="mt-4 space-y-1 text-sm text-gray-600">
                {Number(venta.impuestos) > 0 && (
                    <div className="flex justify-between">
                        <dt>Impuestos</dt>
                        <dd>{dinero(venta.impuestos)}</dd>
                    </div>
                )}
                {Number(venta.descuento) > 0 && (
                    <div className="flex justify-between">
                        <dt>Descuento</dt>
                        <dd>-{dinero(venta.descuento)}</dd>
                    </div>
                )}
                <div className="flex justify-between text-base font-bold text-gray-900">
                    <dt>Total</dt>
                    <dd>{dinero(venta.total)}</dd>
                </div>
            </dl>
        </Modal>
    );
};

export default VentaDetalleModal;
