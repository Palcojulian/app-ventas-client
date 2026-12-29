import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { botService } from '../services/bot.service';
import type { CodigoVinculacion } from '../types/bot.types';

const VINCULOS_KEY = 'bot-vinculos';
const INTERVALO_CONSULTA_MS = 4000;

export const useVinculosBot = (idUsuario: number, esperandoVinculo: boolean) => {
    return useQuery({
        queryKey: [VINCULOS_KEY, idUsuario],
        queryFn: () => botService.getVinculos(),
        refetchInterval: esperandoVinculo ? INTERVALO_CONSULTA_MS : false,
        retry: (intentos, error) =>
            !(isAxiosError(error) && error.response?.status === 403) && intentos < 3,
    });
};

export const useGenerarCodigoBot = (onSuccess?: (codigo: CodigoVinculacion) => void) => {
    const generarMutation = useMutation({
        mutationFn: () => botService.generarCodigo(),
        onSuccess: (codigo) => onSuccess?.(codigo),
    });

    return {
        generar: generarMutation.mutate,
        isLoading: generarMutation.isPending,
        isError: generarMutation.isError,
    };
};

export const useDesvincularBot = (onSuccess?: () => void, onError?: () => void) => {
    const queryClient = useQueryClient();

    const desvincularMutation = useMutation({
        mutationFn: (id: number) => botService.desvincular(id),
        onSuccess: () => onSuccess?.(),
        onError: () => onError?.(),
        onSettled: () => queryClient.invalidateQueries({ queryKey: [VINCULOS_KEY] }),
    });

    return {
        desvincular: desvincularMutation.mutate,
        isLoading: desvincularMutation.isPending,
    };
};
