export type NombreRol = 'admin' | 'vendedor' | 'cliente';

export interface Rol {
    id: number;
    nombre: NombreRol;
}

export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    roles?: Rol[];
}

export interface LoginResponse {
    success: boolean;
    message: string;
    data: AuthSession;
}

export interface AuthSession {
    user: User;
    token: string;
}

export interface MeResponse {
    success: boolean;
    data: User;
}

export interface LoginPayload {
    email: string;
    password: string;
}