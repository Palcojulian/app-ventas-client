import { Pencil } from 'lucide-react';
import { useTabla } from '../hooks/useTabla';
import { useUsuarios } from '../hooks/useUsuario';
import { ROLES } from '../types/usuario.types';
import type { Usuario } from '../types/usuario.types';
import RolesUsuario from './RolesUsuario';
import Buscador from './ui/Buscador';
import Button from './ui/Button';
import Card from './ui/Card';
import EmptyState from './ui/EmptyState';
import Paginacion from './ui/Paginacion';
import Skeleton from './ui/Skeleton';

interface UsuariosTablaProps {
    onEdit: (usuario: Usuario) => void;
}

const textoBusqueda = ({ name, email, roles }: Usuario) =>
    [
        name,
        email,
        ...ROLES.filter((rol) => roles?.some((asignado) => asignado.nombre === rol.value)).map((rol) => rol.label),
    ].join(' ');

const UsuariosTabla = ({ onEdit }: UsuariosTablaProps) => {
    const { data: usuarios, isLoading, isError, refetch } = useUsuarios();
    const tabla = useTabla(usuarios, textoBusqueda);

    return (
        <Card padded={false} className="overflow-hidden">
            <Buscador
                id="buscar_usuarios"
                value={tabla.busqueda}
                onChange={tabla.setBusqueda}
                placeholder="Buscar por nombre, correo o rol"
            />

            {isLoading && (
                <div className="p-4 space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-10 w-full" />
                    ))}
                </div>
            )}

            {isError && (
                <div role="alert" className="p-4 text-sm text-red-700 flex items-center justify-between gap-3">
                    No se pudieron cargar los usuarios.
                    <Button variant="outline" size="sm" onClick={() => refetch()}>
                        Reintentar
                    </Button>
                </div>
            )}

            {usuarios && (
                <ul className="divide-y divide-gray-100">
                    {tabla.visibles.map((usuario) => (
                        <li
                            key={usuario.id}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                        >
                            <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-4">
                                <div className="min-w-0 sm:flex-1">
                                    <p className="text-sm font-medium text-gray-900 truncate">{usuario.name}</p>
                                    <p className="text-xs text-gray-500 truncate">{usuario.email}</p>
                                </div>
                                <div className="mt-2 sm:mt-0 sm:w-56">
                                    <RolesUsuario usuario={usuario} />
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => onEdit(usuario)}
                                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors hover:cursor-pointer"
                                title="Editar"
                                aria-label={`Editar ${usuario.name}`}
                            >
                                <Pencil width={16} height={16} />
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {usuarios && tabla.total === 0 && (
                <EmptyState title="Sin resultados" description="Prueba con otras palabras." />
            )}

            <Paginacion
                desde={tabla.desde}
                mostrados={tabla.visibles.length}
                total={tabla.total}
                pagina={tabla.pagina}
                totalPaginas={tabla.totalPaginas}
                onCambiar={tabla.setPagina}
            />
        </Card>
    );
};

export default UsuariosTabla;
