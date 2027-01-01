import { ROLES } from '../types/usuario.types';
import type { User } from '../types/auth.types';
import Badge from './ui/Badge';

const RolesUsuario = ({ usuario }: { usuario: Pick<User, 'roles'> }) => {
    const roles = ROLES.filter((rol) => usuario.roles?.some((asignado) => asignado.nombre === rol.value));

    if (roles.length === 0) return <Badge variant="warning">Sin rol</Badge>;

    return (
        <div className="flex flex-wrap gap-1">
            {roles.map((rol) => (
                <Badge key={rol.value} variant={rol.value === 'admin' ? 'info' : 'neutral'}>
                    {rol.label}
                </Badge>
            ))}
        </div>
    );
};

export default RolesUsuario;
