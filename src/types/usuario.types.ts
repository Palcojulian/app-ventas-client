import type { NombreRol, User } from './auth.types';

export type Usuario = User;

export interface UsuarioPayload {
    name: string;
    email: string;
    password?: string;
    roles: NombreRol[];
}

export const ROLES: { value: NombreRol; label: string; descripcion: string }[] = [
    { value: 'admin', label: 'Administrador', descripcion: 'Gestiona usuarios y roles, y puede usar el bot.' },
    { value: 'vendedor', label: 'Vendedor', descripcion: 'Registra ventas y puede usar el bot de Telegram.' },
    { value: 'cliente', label: 'Cliente', descripcion: 'No puede usar el bot.' },
];
