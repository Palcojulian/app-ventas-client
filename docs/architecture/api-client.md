# Arquitectura — Cliente HTTP (Axios)

Existe **una sola instancia de Axios** en toda la app: `Api`, definida en `src/config/axios.ts`. Todos los services la importan y la usan directamente. No hay factories, no hay múltiples instancias, no hay re-creación.

## Definición

```ts
// src/config/axios.ts (extracto)
export const Api = axios.create({
    baseURL: import.meta.env.VITE_APP_API_URL,
    headers: { Authorization: `Bearer ${getData('token-user')}` },
});

Api.interceptors.request.use((config) => {
    config.baseURL = import.meta.env.VITE_APP_API_URL;
    const token = getData('token-user');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

Api.interceptors.response.use(
    (response) => response,
    (error) => {
        const habiaSesion = !!getData('token-user');
        if (axios.isAxiosError(error) && error.response?.status === 401 && habiaSesion) {
            destroyData('auth-user');
            destroyData('token-user');
            window.location.replace('/login');
        }
        return Promise.reject(error);
    },
);
```

### Notas

- **`baseURL` viene de `import.meta.env.VITE_APP_API_URL`**, que se resuelve a `http://127.0.0.1:8000` por defecto. Ver [`development/environment.md`](../development/environment.md).
- El interceptor **re-lee el token en cada request** desde `localStorage`. Es lo correcto: el token puede aparecer (login) o desaparecer (logout) en cualquier momento.
- **Interceptor de respuesta:** ante un 401 con sesión abierta, borra la sesión y vuelve a `/login`. Ver [`architecture/authentication.md`](./authentication.md).

## Services

Cada recurso tiene un archivo `src/services/<recurso>.service.ts` con **funciones puras** que devuelven `data` ya extraído de la respuesta de Axios.

### `auth.service.ts`

```ts
import { Api } from '../config/axios';

export const authService = {
    login: async (payload: LoginPayload): Promise<AuthSession> => {
        const { data } = await Api.post<LoginResponse>('/api/auth/login', payload);
        return data.data;          // { user, token }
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
```

### `categoria.service.ts` (paradigma CRUD)

```ts
export const categoriaService = {
    getAll: async (): Promise<Categoria[]> => {
        const { data } = await Api.get<Categoria[]>('/api/v1/categorias');
        return data;
    },
    create: async (payload: CategoriaPayload): Promise<CategoriaResponse> => {
        const { data } = await Api.post<CategoriaResponse>('/api/v1/categorias', payload);
        return data;
    },
    update: async (id: number, payload: CategoriaPayload): Promise<CategoriaResponse> => {
        const { data } = await Api.put<CategoriaResponse>(`/api/v1/categorias/${id}`, payload);
        return data;
    },
};
```

### Otros services

`producto.service.ts`, `proveedor.service.ts`, `compra.service.ts` y `venta.service.ts` siguen el mismo patrón. `compra` solo tiene `getAll` y `create`; `venta` añade `update`, que solo cambia el estado. `usuario.service.ts` tiene `getAll`, `create` y `update`. `bot.service.ts` lista, genera y elimina vínculos de Telegram.

## Endpoints consumidos

| Recurso | GET | POST | PUT | DELETE |
|---|---|---|---|---|
| Auth | `/api/auth/me` | `/api/auth/login`, `/api/auth/logout` | — | — |
| Categorías | `/api/v1/categorias` | `/api/v1/categorias` | `/api/v1/categorias/:id` | — |
| Proveedores | `/api/v1/proveedores` | `/api/v1/proveedores` | `/api/v1/proveedores/:id` | — |
| Productos | `/api/v1/productos` | `/api/v1/productos` | `/api/v1/productos/:id` | — |
| Compras | `/api/v1/compras` | `/api/v1/compras` | — | — |
| Ventas | `/api/v1/ventas` | `/api/v1/ventas` | `/api/v1/ventas/:id` (estado) | — |
| Usuarios (solo admin) | `/api/v1/usuarios` | `/api/v1/usuarios` | `/api/v1/usuarios/:id` | — |
| Vínculos de Telegram | `/api/v1/bot/vinculos` | `/api/v1/bot/vinculos` (genera el código) | — | `/api/v1/bot/vinculos/:id` |

Productos tiene además `POST /api/v1/productos/importar`.

⚠ **El cliente solo usa DELETE para desvincular Telegram.** El backend sí expone DELETE en otros recursos. En categorías responde 409 si tienen productos; en usuarios no existe.

## Forma de la respuesta del backend

- **Recursos** (`/api/v1/categorias`, `/api/v1/usuarios`, etc.): el backend devuelve el objeto o la lista directamente. El service hace `return data`.
- **Auth** (`/api/auth/login`, `/api/auth/me`): la respuesta viene envuelta en `{ success, data, message? }`. El service hace `return data.data`.
- **Errores de validación (422):** `{ success: false, message, errores }`. `errores` es un texto con los motivos separados por ` | `; `message` es genérico, así que conviene mostrar `errores` primero, como hacen `CategoriaForm` y `UsuarioForm`.

## Tipado de errores

Los services **no tipan errores**. `mutationFn: (payload) => service.create(payload)` devuelve `Promise<CategoriaResponse>`, pero la mutación de TanStack Query recibe `error: unknown` por defecto. Los forms hacen un cast inline:

```ts
const message = (createError as { response?: { data?: { message?: string } } })
    ?.response?.data?.message ?? 'Error';
```

Mejora propuesta: tipar la mutación con `useMutation<CategoriaResponse, AxiosError<{ message?: string }>, CategoriaPayload>`. Ver [`conventions/error-handling.md`](../conventions/error-handling.md).

## Buenas prácticas respetadas

- ✅ Una sola instancia.
- ✅ `baseURL` desde variable de entorno.
- ✅ Interceptor de request para auth header.
- ✅ Interceptor de respuesta para sesiones vencidas (401).
- ✅ Services sin estado, funciones puras.
- ✅ Tipos de retorno explícitos.

## Anti-patrones / mejoras

- ❌ **No hay cancelación de requests** con `AbortController` al desmontar componentes. Riesgo bajo en esta app (no hay fetches costosos), pero es una mejora si se añaden vistas con polling.
- ❌ **No hay reintento** (`axios-retry` o `useQuery.retry`).
- ❌ **No hay timeout global**. `axios.defaults.timeout` está sin definir.
- ❌ **No hay logging de requests** en dev. Útil para debug.
- ❌ **El prefijo `/api/v1` está hardcodeado** en cada service. Si cambia, hay que tocarlos todos. Mejora: añadirlo al `baseURL` o a una constante.

## Cómo añadir un endpoint nuevo

1. Añadir el tipo de payload y respuesta en `src/types/<recurso>.types.ts`.
2. Añadir la función en `src/services/<recurso>.service.ts`.
3. Si es GET: crear (o reusar) el hook de listado.
4. Si es POST/PUT/DELETE: crear (o ampliar) el hook de mutación, e invalidar las queries correspondientes en `onSuccess`.
5. Usar el hook en el componente.

Ver paso a paso completo en [`development/adding-a-new-entity.md`](../development/adding-a-new-entity.md).
