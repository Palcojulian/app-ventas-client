import { CircleUser } from 'lucide-react';
import VincularTelegram from '../components/VincularTelegram';
import RolesUsuario from '../components/RolesUsuario';
import Card from '../components/ui/Card';
import { useUsuarioActual } from '../hooks/useUsuarioActual';

const Perfil = () => {
    const { user } = useUsuarioActual();

    return (
        <div className="space-y-5 max-w-2xl">
            <Card className="flex items-center gap-4">
                <CircleUser className="text-indigo-500 w-12 h-12 flex-shrink-0" />
                <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">{user?.name ?? 'Usuario'}</h3>
                    <p className="text-sm text-gray-500 truncate">{user?.email ?? ''}</p>
                    {user && (
                        <div className="mt-2">
                            <RolesUsuario usuario={user} />
                        </div>
                    )}
                </div>
            </Card>

            <VincularTelegram idUsuario={user?.id ?? 0} />
        </div>
    );
};

export default Perfil;
