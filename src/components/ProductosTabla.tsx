import { useState } from 'react';
import { Eye, Pencil } from 'lucide-react';
import { useProductos } from '../hooks/useProducto';
import { useTabla } from '../hooks/useTabla';
import { dinero } from '../utils/formato';
import ProductoDetalleModal from './ProductoDetalleModal';
import Buscador from './ui/Buscador';
import EmptyState from './ui/EmptyState';
import Paginacion from './ui/Paginacion';
import type { Producto } from '../types/producto.types';

const textoBusqueda = ({ id, codigo, codigo_barras, nombre, categoria }: Producto) =>
    [id, codigo, codigo_barras, nombre, categoria].join(' ');

interface ProductosTablaProps {
    onEdit: (producto: Producto) => void;
}

interface ProductoAccionesProps extends ProductosTablaProps {
    producto: Producto;
    onVer: (producto: Producto) => void;
}

const botonAccion =
    'inline-flex items-center justify-center p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors hover:cursor-pointer';

const ProductoAcciones = ({ producto, onVer, onEdit }: ProductoAccionesProps) => (
    <div className="flex justify-end gap-1">
        <button
            type="button"
            onClick={() => onVer(producto)}
            className={botonAccion}
            title="Ver información completa"
            aria-label={`Ver información de ${producto.nombre}`}
        >
            <Eye width={16} height={16} />
        </button>
        <button
            type="button"
            onClick={() => onEdit(producto)}
            className={botonAccion}
            title="Editar"
            aria-label={`Editar ${producto.nombre}`}
        >
            <Pencil width={16} height={16} />
        </button>
    </div>
);

const ProductosTabla = ({ onEdit }: ProductosTablaProps) => {
    const { data: productos, isLoading } = useProductos();
    const tabla = useTabla(productos, textoBusqueda);

    const [detalle, setDetalle] = useState<Producto | null>(null);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 w-full overflow-hidden">
            <Buscador
                id="buscar_productos"
                value={tabla.busqueda}
                onChange={tabla.setBusqueda}
                placeholder="Buscar por nombre, código o categoría"
            />

            <div className="hidden sm:block overflow-x-auto scrollbar-thin">
                <table className="w-full min-w-[540px]">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                            <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Códigos</th>
                            <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                            <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Precio</th>
                            <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cantidad disponible</th>
                            <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {isLoading
                            ? Array.from({ length: 4 }).map((_, i) => (
                                  <tr key={`skel-${i}`}>
                                      {Array.from({ length: 6 }).map((__, j) => (
                                          <td key={j} className="px-3 py-3">
                                              <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                                          </td>
                                      ))}
                                  </tr>
                              ))
                            : tabla.visibles.length > 0
                              ? tabla.visibles.map((producto) => (
                                    <tr key={producto.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-3 py-3 text-sm text-gray-500">{producto.id}</td>
                                        <td className="px-3 py-3 text-sm font-mono text-gray-700">
                                            {producto.codigo}
                                            {producto.codigo_barras && (
                                                <span className="block text-xs text-gray-500">
                                                    {producto.codigo_barras}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-3 py-3 text-sm font-medium text-gray-900">
                                            {producto.nombre}
                                        </td>
                                        <td className="px-3 py-3 text-sm font-medium text-gray-900 whitespace-nowrap">
                                            {dinero(producto.precio_venta)}
                                        </td>
                                        <td className="px-3 py-3 text-sm text-gray-900">{producto.stock_actual}</td>
                                        <td className="px-3 py-3">
                                            <ProductoAcciones producto={producto} onVer={setDetalle} onEdit={onEdit} />
                                        </td>
                                    </tr>
                                ))
                              : (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-10">
                                            <EmptyState
                                                title={tabla.buscando ? 'Sin resultados' : 'Sin productos'}
                                                description={
                                                    tabla.buscando
                                                        ? 'Prueba con otras palabras.'
                                                        : 'Aún no hay productos en el inventario.'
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
                    tabla.visibles.map((producto) => (
                        <div key={producto.id} className="p-4 flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                                <h4 className="text-sm font-semibold text-gray-900 break-words">{producto.nombre}</h4>
                                <p className="mt-0.5 text-xs text-gray-500">
                                    #{producto.id} · {producto.codigo}
                                    {producto.codigo_barras ? ` · ${producto.codigo_barras}` : ''}
                                </p>
                                <p className="mt-2 text-sm font-semibold text-gray-900">
                                    {dinero(producto.precio_venta)}
                                </p>
                                <p className="text-xs text-gray-600">
                                    Cantidad disponible: {producto.stock_actual}
                                </p>
                            </div>
                            <ProductoAcciones producto={producto} onVer={setDetalle} onEdit={onEdit} />
                        </div>
                    ))
                ) : (
                    <EmptyState
                        title={tabla.buscando ? 'Sin resultados' : 'Sin productos'}
                        description={
                            tabla.buscando
                                ? 'Prueba con otras palabras.'
                                : 'Aún no hay productos en el inventario.'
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

            <ProductoDetalleModal producto={detalle} onClose={() => setDetalle(null)} />
        </div>
    );
};

export default ProductosTabla;
