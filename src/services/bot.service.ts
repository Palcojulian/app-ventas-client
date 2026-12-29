import { Api } from '../config/axios';
import type {
    CodigoVinculacion,
    CodigoVinculacionResponse,
    VinculoBot,
    VinculosBotResponse,
} from '../types/bot.types';

export const botService = {
    getVinculos: async (): Promise<VinculoBot[]> => {
        const { data } = await Api.get<VinculosBotResponse>('/api/v1/bot/vinculos');
        return data.data;
    },
    generarCodigo: async (): Promise<CodigoVinculacion> => {
        const { data } = await Api.post<CodigoVinculacionResponse>('/api/v1/bot/vinculos');
        return data.data;
    },
    desvincular: async (id: number): Promise<void> => {
        await Api.delete(`/api/v1/bot/vinculos/${id}`);
    },
};
