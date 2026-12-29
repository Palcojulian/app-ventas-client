import { useState } from 'react';
import type { FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Edit3, Loader2, Lock, Mail, RefreshCw, Save, User, UserPlus } from 'lucide-react';
import { useCreateUsuario, useUpdateUsuario } from '../hooks/useUsuario';
import { useUsuarioActual } from '../hooks/useUsuarioActual';
import type { NombreRol } from '../types/auth.types';
import { ROLES } from '../types/usuario.types';
import type { Usuario, UsuarioPayload } from '../types/usuario.types';
import Badge from './ui/Badge';
import Button from './ui/Button';
import Card from './ui/Card';
import Input from './ui/Input';
import { useToast } from './ui/useToast';

interface UsuarioFormProps {
    usuario?: Usuario;
    onCancel?: () => void;
}

const PASSWORD_MIN = 8;

const UsuarioForm = ({ usuario, onCancel }: UsuarioFormProps) => {
    const isEditMode = !!usuario;
    const toast = useToast();
    const { user: usuarioActual } = useUsuarioActual();
    const esUnoMismo = isEditMode && usuario.id === usuarioActual?.id;

    const [name, setName] = useState(usuario?.name ?? '');
    const [email, setEmail] = useState(usuario?.email ?? '');
    const [password, setPassword] = useState('');
    const [roles, setRoles] = useState<NombreRol[]>(
        usuario ? (usuario.roles ?? []).map((rol) => rol.nombre) : ['vendedor'],
    );
    const [errorLocal, setErrorLocal] = useState('');

    const handleReset = () => {
        setName('');
        setEmail('');
        setPassword('');
        setRoles(['vendedor']);
        setErrorLocal('');
    };

    const handleSuccess = (mensaje: string) => {
        handleReset();
        toast.success(mensaje);
        onCancel?.();
    };

    const { create, isLoading: isCreating, error: createError } = useCreateUsuario(() =>
        handleSuccess('Usuario creado exitosamente'),
    );
    const { update, isLoading: isUpdating, error: updateError } = useUpdateUsuario(() =>
        handleSuccess('Usuario actualizado exitosamente'),
    );
    const isLoading = isCreating || isUpdating;

    const handleToggleRol = (rol: NombreRol) => {
        setRoles((prev) => (prev.includes(rol) ? prev.filter((r) => r !== rol) : [...prev, rol]));
    };

    const validar = () => {
        if (!name.trim() || !email.trim()) return 'Completa el nombre y el correo electrónico.';
        if (!isEditMode && !password) return 'Escribe una contraseña.';
        if (password && password.length < PASSWORD_MIN) {
            return `La contraseña debe tener al menos ${PASSWORD_MIN} caracteres.`;
        }
        if (roles.length === 0) return 'Selecciona al menos un rol.';
        return '';
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        const mensaje = validar();
        setErrorLocal(mensaje);
        if (mensaje) return;

        const payload: UsuarioPayload = {
            name: name.trim(),
            email: email.trim(),
            roles,
            ...(password ? { password } : {}),
        };

        if (usuario) {
            update({ id: usuario.id, payload });
        } else {
            create(payload);
        }
    };

    const serverError = createError ?? updateError;
    const respuesta = isAxiosError<{ message?: string; errores?: string }>(serverError)
        ? serverError.response?.data
        : undefined;
    const mensajeError =
        errorLocal ||
        (serverError ? (respuesta?.errores ?? respuesta?.message ?? 'No se pudo guardar el usuario.') : '');

    return (
        <Card>
            <div className="flex items-start justify-between gap-3 mb-5">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        {isEditMode ? <Edit3 size={18} /> : <UserPlus size={18} />}
                        {isEditMode ? 'Editar usuario' : 'Nuevo usuario'}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                        {isEditMode
                            ? 'Modifica los datos y los roles del usuario.'
                            : 'Crea una cuenta y asígnale sus roles.'}
                    </p>
                </div>
                {isEditMode && <Badge variant="warning">Editando</Badge>}
            </div>

            {mensajeError && (
                <div
                    role="alert"
                    className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg border border-red-200 text-sm"
                >
                    {mensajeError}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Nombre"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nombre completo"
                    maxLength={255}
                    required
                    leftIcon={<User size={16} />}
                />

                <Input
                    label="Correo electrónico"
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    maxLength={255}
                    autoComplete="off"
                    required
                    leftIcon={<Mail size={16} />}
                />

                <Input
                    label={isEditMode ? 'Nueva contraseña' : 'Contraseña'}
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    maxLength={72}
                    autoComplete="new-password"
                    required={!isEditMode}
                    helper={
                        isEditMode
                            ? 'Déjala vacía para no cambiarla. Si la cambias, se cerrarán sus sesiones abiertas.'
                            : `Mínimo ${PASSWORD_MIN} caracteres. Compártela con el usuario de forma segura.`
                    }
                    leftIcon={<Lock size={16} />}
                />

                <fieldset>
                    <legend className="block text-sm font-medium text-gray-700 mb-1.5">
                        Roles<span className="text-red-500 ml-1">*</span>
                    </legend>
                    <div className="space-y-2">
                        {ROLES.map((rol) => {
                            const bloqueado = esUnoMismo && rol.value === 'admin';
                            return (
                                <label
                                    key={rol.value}
                                    className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 hover:cursor-pointer has-checked:border-indigo-300 has-checked:bg-indigo-50"
                                >
                                    <input
                                        type="checkbox"
                                        checked={roles.includes(rol.value)}
                                        onChange={() => handleToggleRol(rol.value)}
                                        disabled={bloqueado}
                                        className="mt-1 accent-indigo-600"
                                    />
                                    <span>
                                        <span className="block text-sm font-medium text-gray-900">{rol.label}</span>
                                        <span className="block text-xs text-gray-500">
                                            {bloqueado
                                                ? 'No puedes quitarte a ti mismo este rol.'
                                                : rol.descripcion}
                                        </span>
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                </fieldset>

                <div className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
                    <Button
                        variant="outline"
                        onClick={isEditMode ? onCancel : handleReset}
                        fullWidth
                        leftIcon={<RefreshCw size={16} />}
                    >
                        {isEditMode ? 'Cancelar' : 'Limpiar'}
                    </Button>
                    <Button
                        type="submit"
                        disabled={isLoading}
                        fullWidth
                        leftIcon={
                            isLoading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />
                        }
                    >
                        {isLoading ? 'Guardando...' : isEditMode ? 'Actualizar' : 'Crear usuario'}
                    </Button>
                </div>
            </form>
        </Card>
    );
};

export default UsuarioForm;
