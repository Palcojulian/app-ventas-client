import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ventaService } from '../services/venta.service';
import type { VentaPayload, VentaUpdatePayload } from '../types/venta.types';

export const useVentas = () => {
    return useQuery({
        queryKey: ['ventas'],
        queryFn: () => ventaService.getAll(),
    });
};

export const useVentaItems = (id: number) => {
    return useQuery({
        queryKey: ['ventas', id, 'items'],
        queryFn: () => ventaService.getItems(id),
    });
};

export const useCreateVenta = (onSuccess?: () => void) => {
    const queryClient = useQueryClient();

    const createMutation = useMutation({
        mutationFn: (payload: VentaPayload) => ventaService.create(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ventas'] });
            queryClient.invalidateQueries({ queryKey: ['productos'] });
            onSuccess?.();
        },
    });

    return {
        create: createMutation.mutate,
        isLoading: createMutation.isPending,
        isError: createMutation.isError,
        isSuccess: createMutation.isSuccess,
        error: createMutation.error,
    };
};

export const useUpdateVenta = () => {
    const queryClient = useQueryClient();

    const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number; payload: VentaUpdatePayload }) =>
            ventaService.update(id, payload),
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['ventas'] });
            queryClient.invalidateQueries({ queryKey: ['productos'] });
        },
    });

    return {
        update: updateMutation.mutate,
        isLoading: updateMutation.isPending,
        isError: updateMutation.isError,
        isSuccess: updateMutation.isSuccess,
        error: updateMutation.error,
    };
};
