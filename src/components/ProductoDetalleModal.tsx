import type { Producto } from '../types/producto.types';
import { dinero } from '../utils/formato';
import Badge from './ui/Badge';
import { estadoToVariant } from './ui/badge-helpers';
import DatosLista from './ui/DatosLista';
import Modal from './ui/Modal';

interface ProductoDetalleModalProps {
    producto: Producto | null;
    onClose: () => void;
}

const ProductoDetalleModal = ({ producto, onClose }: ProductoDetalleModalProps) => (
    <Modal open={producto !== null} onClose={onClose} title={producto?.nombre} size="lg">
        {producto && (
            <DatosLista
                datos={[
                    { etiqueta: 'ID', valor: producto.id },
                    {
                        etiqueta: 'Estado',
                        valor: <Badge variant={estadoToVariant(producto.estado)}>{producto.estado}</Badge>,
                    },
                    { etiqueta: 'Código', valor: producto.codigo },
                    { etiqueta: 'Código de barras', valor: producto.codigo_barras },
                    { etiqueta: 'Categoría', valor: producto.categoria },
                    { etiqueta: 'Unidad de medida', valor: producto.unidad_medida },
                    { etiqueta: 'Precio de venta', valor: dinero(producto.precio_venta) },
                    { etiqueta: 'Costo', valor: dinero(producto.costo) },
                    { etiqueta: 'Cantidad disponible', valor: String(producto.stock_actual) },
                    { etiqueta: 'Cantidad mínima', valor: String(producto.stock_minimo) },
                    { etiqueta: 'Descripción', valor: producto.descripcion },
                    { etiqueta: 'Última actualización', valor: new Date(producto.updated_at).toLocaleString('es-CO') },
                ]}
            />
        )}
    </Modal>
);

export default ProductoDetalleModal;
