import { Api } from '../config/axios';
import type { Venta, VentaItem, VentaPayload, VentaResponse, VentaUpdatePayload } from '../types/venta.types';

export const ventaService = {
    getAll: async (): Promise<Venta[]> => {
        const { data } = await Api.get<Venta[]>('/api/v1/ventas');
        return data;
    },
    getItems: async (id: number): Promise<VentaItem[]> => {
        const { data } = await Api.get<{ items_venta: VentaItem[] }>(`/api/v1/ventas/${id}`);
        return data.items_venta;
    },
    create: async (payload: VentaPayload): Promise<VentaResponse> => {
        const { data } = await Api.post<VentaResponse>('/api/v1/ventas', payload);
        return data;
    },
    update: async (id: number, payload: VentaUpdatePayload): Promise<VentaResponse> => {
        const { data } = await Api.put<VentaResponse>(`/api/v1/ventas/${id}`, payload);
        return data;
    },
};
