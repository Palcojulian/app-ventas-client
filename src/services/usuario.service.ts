import { Api } from '../config/axios';
import type { Usuario, UsuarioPayload } from '../types/usuario.types';

export const usuarioService = {
    getAll: async (): Promise<Usuario[]> => {
        const { data } = await Api.get<Usuario[]>('/api/v1/usuarios');
        return data;
    },
    create: async (payload: UsuarioPayload): Promise<Usuario> => {
        const { data } = await Api.post<Usuario>('/api/v1/usuarios', payload);
        return data;
    },
    update: async (id: number, payload: UsuarioPayload): Promise<Usuario> => {
        const { data } = await Api.put<Usuario>(`/api/v1/usuarios/${id}`, payload);
        return data;
    },
};
