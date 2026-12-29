import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usuarioService } from '../services/usuario.service';
import type { UsuarioPayload } from '../types/usuario.types';
import { USUARIO_ACTUAL_KEY } from './useUsuarioActual';

export const useUsuarios = () => {
    return useQuery({
        queryKey: ['usuarios'],
        queryFn: () => usuarioService.getAll(),
    });
};

export const useCreateUsuario = (onSuccess?: () => void) => {
    const queryClient = useQueryClient();

    const createMutation = useMutation({
        mutationFn: (payload: UsuarioPayload) => usuarioService.create(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['usuarios'] });
            onSuccess?.();
        },
    });

    return {
        create: createMutation.mutate,
        isLoading: createMutation.isPending,
        error: createMutation.error,
    };
};

export const useUpdateUsuario = (onSuccess?: () => void) => {
    const queryClient = useQueryClient();

    const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number; payload: UsuarioPayload }) =>
            usuarioService.update(id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['usuarios'] });
            queryClient.invalidateQueries({ queryKey: [USUARIO_ACTUAL_KEY] });
            onSuccess?.();
        },
    });

    return {
        update: updateMutation.mutate,
        isLoading: updateMutation.isPending,
        error: updateMutation.error,
    };
};
