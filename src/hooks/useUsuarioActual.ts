import { useQuery } from '@tanstack/react-query';
import { authService } from '../services/auth.service';
import type { User } from '../types/auth.types';
import { getData, saveData } from '../utils/storage';

export const USUARIO_ACTUAL_KEY = 'usuario-actual';

/**
 * Usuario de la sesión. Muestra el guardado al iniciar sesión y lo actualiza
 * desde la API, para que los cambios de rol se reflejen sin volver a entrar.
 */
export const useUsuarioActual = () => {
    const { data, isPending } = useQuery({
        queryKey: [USUARIO_ACTUAL_KEY],
        queryFn: async () => {
            const usuario = await authService.me();
            saveData('auth-user', usuario);
            return usuario;
        },
        staleTime: 60 * 1000,
        retry: 1,
    });

    const user = data ?? getData<User>('auth-user');

    return {
        user,
        esAdmin: user?.roles?.some((rol) => rol.nombre === 'admin') ?? false,
        isPending,
    };
};
