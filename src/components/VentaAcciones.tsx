import { Ban, CheckCircle2 } from 'lucide-react';
import type { EstadoVenta, Venta } from '../types/venta.types';
import Button from './ui/Button';

interface VentaAccionesProps {
    venta: Venta;
    onCambiarEstado: (venta: Venta, estado: EstadoVenta) => void;
}

const VentaAcciones = ({ venta, onCambiarEstado }: VentaAccionesProps) => {
    if (venta.estado !== 'pendiente' && venta.estado !== 'completado') {
        return null;
    }

    return (
        <div className="flex gap-2">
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
            <Button
                variant="outline"
                size="sm"
                onClick={() => onCambiarEstado(venta, 'cancelado')}
                leftIcon={<Ban size={14} />}
                aria-label={`Anular venta ${venta.numero_factura}`}
            >
                Anular
            </Button>
        </div>
    );
};

export default VentaAcciones;
