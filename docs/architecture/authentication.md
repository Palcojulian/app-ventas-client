# Arquitectura — Autenticación

La app usa autenticación con **bearer token opaco de Laravel Sanctum** almacenado en `localStorage`. No hay refresh token, no hay cookies `httpOnly`, el cliente no interpreta el token.

## Almacenamiento

`src/utils/storage.ts` define wrappers tipados de `localStorage`:

```ts
export const getData = <T>(key: string): T | null => {
    const value = localStorage.getItem(key);
    if (value === null) return null;
    try { return JSON.parse(value) as T; }
    catch { return value as T; }  // permite tokens (string plano)
};

export const saveData = (key: string, data: unknown) => {
    const value = typeof data === 'string' ? data : JSON.stringify(data);
    localStorage.setItem(key, value);
};

export const destroyData = (key: string) => localStorage.removeItem(key);
export const destroyAllData = () => localStorage.clear();
```

### Claves usadas

| Clave | Tipo | Contenido | Quién lo lee |
|---|---|---|---|
| `token-user` | `string` (token plano) | El bearer token. | `axios` interceptor, `<ProtectedRoute>`, `<GuestRoute>`. |
| `auth-user` | `User` (objeto) | Datos del usuario autenticado. | `useUsuarioActual`, `VentaForm.tsx`. |

⚠ **`destroyAllData()` borra todas las claves** de `localStorage`. Se usa en logout pero **borraría también cualquier futuro dato no-auth**. Hoy no hay otros datos, pero es una trampa a futuro. Ver [`operations/troubleshooting.md`](../operations/troubleshooting.md).

## Hook `useAuth` (`src/hooks/useAuth.ts`)

Expone `login`, `logout`, `isLoading`, `isError`, `error` e `isLoggingOut`.

- **Login:** vacía la caché de TanStack Query, guarda `auth-user` y `token-user` y navega a `/inicio`.
- **Logout:** borra el storage, navega a `/login` y vacía la caché, para que el siguiente usuario no vea datos del anterior.

## Usuario actual y roles (`src/hooks/useUsuarioActual.ts`)

```ts
const { user, esAdmin, isPending } = useUsuarioActual();
```

Muestra el usuario guardado en `auth-user` y lo refresca desde `GET /api/auth/me` (`staleTime` de un minuto). Así, un cambio de rol se refleja sin volver a iniciar sesión.

Los roles posibles son `admin`, `vendedor` y `cliente`. `esAdmin` controla el enlace **Usuarios** del sidebar y `<AdminRoute>`. Es solo una ayuda de interfaz: el permiso real lo comprueba el backend, que responde 403.

`VentaForm` todavía lee `getData<User>('auth-user')` directamente.

## Alta de usuarios

No hay registro público. Un administrador crea las cuentas y asigna los roles en `/usuarios`; el primer administrador se crea en el backend con `php artisan usuarios:crear-admin {email}`. Reglas del formulario:

- La contraseña tiene un mínimo de 8 caracteres. Al editar es opcional; cambiarla cierra las sesiones de ese usuario.
- Hay que elegir al menos un rol.
- Un administrador no puede quitarse su propio rol de administrador.

## Flujo de login

```
<Login/> captura email/password
    └── useAuth().login.mutate({ email, password })
            └── authService.login() → POST /api/auth/login
                    └── Api (axios) → backend
                            └── 200 { success, message, data: { user, token } }
                                    └── onSuccess:
                                        ├── saveData('auth-user', user)
                                        ├── saveData('token-user', token)
                                        └── navigate('/inicio', { replace: true })
```

`Login.tsx` solo lee `isLoading` para deshabilitar el botón y `isError` para mostrar un mensaje hardcodeado: **"Credenciales inválidas"**. El mensaje real del backend no se muestra al usuario. Mejora: extraer el mensaje con `getApiErrorMessage(error)`.

## Flujo de logout

```
<Header> "logout" click
    └── useAuth().logout.mutate()
            └── authService.logout() → POST /api/auth/logout
                    └── onSuccess:
                        ├── destroyData('auth-user')
                        ├── destroyData('token-user')
                        ├── destroyAllData()
                        ├── navigate('/login', { replace: true })
                        └── queryClient.clear()
```

El `replace: true` evita que el botón "atrás" del navegador devuelva al usuario a una página autenticada.

## Guards de ruta

`<ProtectedRoute>` y `<GuestRoute>` son **síncronos** y leen `localStorage` directamente:

```tsx
// ProtectedRoute
if (!getData<string>('token-user')) {
    return <Navigate to="/login" replace />;
}

// GuestRoute
if (getData<string>('token-user')) {
    return <Navigate to="/inicio" replace />;
}
```

**No validan el token** (no decodifican, no verifican expiración, no hacen ping al backend). Si un token expirado queda en `localStorage`, el guard lo considera válido hasta que la primera petición devuelva 401 (ver abajo).

`<AdminRoute>` sí consulta al backend, a través de `useUsuarioActual()`. Ver [`routing.md`](./routing.md#guards).

## Axios interceptor

`src/config/axios.ts` configura la instancia única. El código está en [`api-client.md`](./api-client.md#definición).

**Por qué el interceptor y no solo el constructor:** el header `Authorization` del constructor se evalúa **una vez** al crear la instancia. Si el usuario no está logado al inicio, el header es `Bearer null` y queda fijo para siempre. El interceptor re-lee `localStorage` **en cada request**, garantizando que el token actual se use.

## Manejo de 401

`src/config/axios.ts` tiene un interceptor de respuesta. Ante un 401 con sesión abierta (token vencido o revocado, por ejemplo tras un cambio de contraseña), borra `auth-user` y `token-user` y vuelve a `/login`. El 401 del propio login no redirige, porque todavía no hay sesión.

## Endpoints de auth consumidos

| Método | Path | Body | Respuesta |
|---|---|---|---|
| `POST` | `/api/auth/login` | `{ email, password }` | `{ success, message, data: { user, token } }` |
| `GET` | `/api/auth/me` | — | `{ success, data: User }` |
| `POST` | `/api/auth/logout` | — | `void` o `{ success: true }` |

Ver [`architecture/api-client.md`](./api-client.md) para el resto de endpoints.

## Tipos

`src/types/auth.types.ts`:

```ts
export type NombreRol = 'admin' | 'vendedor' | 'cliente';

export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    roles?: { id: number; nombre: NombreRol }[];
}

export interface AuthSession {
    user: User;
    token: string;
}

export interface LoginResponse {
    success: boolean;
    message: string;
    data: AuthSession;
}
```

## Decisiones de diseño — quéDate cuenta

1. **`localStorage` vs. cookie httpOnly**: se eligió `localStorage` por simplicidad. La consecuencia es que el token es accesible desde cualquier script de la página (vulnerable a XSS). Si el riesgo es aceptable (intranet, app de confianza), está bien; si no, mover a cookie httpOnly.
2. **Sin refresh token**: el token caduca y el usuario debe re-loguear. No hay flujo de "renew".
3. **Sin decodificación local**: el cliente no sabe cuándo expira el token. El backend es la única fuente de verdad.
4. **Sin CSRF**: irrelevante porque la auth es por header `Authorization`, no por cookie automática.
5. **`destroyAllData()` en logout**: blanket clear. Aceptable hoy; problemático si se añaden otras claves.
