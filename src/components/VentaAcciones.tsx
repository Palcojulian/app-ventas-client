import { Ban, CheckCircle2, Eye } from 'lucide-react';
import type { EstadoVenta, Venta } from '../types/venta.types';
import Button from './ui/Button';

interface VentaAccionesProps {
    venta: Venta;
    onVer: (venta: Venta) => void;
    onCambiarEstado: (venta: Venta, estado: EstadoVenta) => void;
}

const VentaAcciones = ({ venta, onVer, onCambiarEstado }: VentaAccionesProps) => (
    <div className="flex flex-wrap gap-2">
        <Button
            variant="ghost"
            size="sm"
            onClick={() => onVer(venta)}
            leftIcon={<Eye size={14} />}
            aria-label={`Ver productos de la venta ${venta.numero_factura}`}
        >
            Ver
        </Button>
        {venta.estado === 'pendiente' && (
            <Button
                size="sm"
                onClick={() => onCambiarEstado(venta, 'completado')}
                leftIcon={<CheckCircle2 size={14} />}
                aria-label={`Completar venta ${venta.numero_factura}`}
            >
                Completar
            </Button>
        )}
        {(venta.estado === 'pendiente' || venta.estado === 'completado') && (
            <Button
                variant="outline"
                size="sm"
                onClick={() => onCambiarEstado(venta, 'cancelado')}
                leftIcon={<Ban size={14} />}
                aria-label={`Anular venta ${venta.numero_factura}`}
            >
                Anular
            </Button>
        )}
    </div>
);

export default VentaAcciones;
