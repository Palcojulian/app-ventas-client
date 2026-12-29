import { Api } from '../config/axios';
import type { AuthSession, LoginPayload, LoginResponse, MeResponse, User } from '../types/auth.types';

interface LogoutResponse {
    success: boolean;
    message: string;
}

export const authService = {
    login: async (payload: LoginPayload): Promise<AuthSession> => {
        const { data } = await Api.post<LoginResponse>('/api/auth/login', payload);
        return data.data;
    },
    me: async (): Promise<User> => {
        const { data } = await Api.get<MeResponse>('/api/auth/me');
        return data.data;
    },
    logout: async (): Promise<LogoutResponse> => {
        const { data } = await Api.post<LogoutResponse>('/api/auth/logout');
        return data;
    },
};