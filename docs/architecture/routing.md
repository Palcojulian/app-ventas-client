# Arquitectura — Ruteo

El proyecto usa la **API declarativa clásica** de React Router v7 (`<BrowserRouter>` + `<Routes>` + `<Route element>`), no las *Data Router APIs* (`createBrowserRouter`, `loader`, `action`). Todas las rutas están declaradas **inline en `src/App.tsx`**; no existe un archivo `routes.ts` central.

## Declaración actual

```tsx
// src/App.tsx (extracto)
<QueryProvider>
 <ToastProvider>
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={
        <GuestRoute><Login/></GuestRoute>
      }/>

      <Route path="/inicio" element={
        <ProtectedPage><Home/></ProtectedPage>
      }/>

      <Route path="/categorias" element={
        <ProtectedPage><Categorias/></ProtectedPage>
      }/>
      {/* … proveedores, productos, compras, ventas, perfil, usuarios … */}

      <Route path="*" element={<Navigate to="/inicio" replace />}/>
    </Routes>
  </BrowserRouter>
 </ToastProvider>
</QueryProvider>
```

## Mapa de rutas

| Path | Guard | Layout | Página | Notas |
|---|---|---|---|---|
| `/login` | `<GuestRoute>` | — | `<Login/>` | Si ya hay sesión, redirige a `/inicio`. |
| `/inicio` | `<ProtectedRoute>` | `<MainLayout>` | `<Home/>` | Resumen con indicadores y últimas ventas. |
| `/categorias` | `<ProtectedRoute>` | `<MainLayout>` | `<Categorias/>` | |
| `/proveedores` | `<ProtectedRoute>` | `<MainLayout>` | `<Proveedores/>` | |
| `/productos` | `<ProtectedRoute>` | `<MainLayout>` | `<Productos/>` | |
| `/compras` | `<ProtectedRoute>` | `<MainLayout>` | `<Compras/>` | Usa tabs internas `Registrar` / `Listar`. |
| `/ventas` | `<ProtectedRoute>` | `<MainLayout>` | `<Ventas/>` | Usa tabs internas `Registrar` / `Listar`. |
| `/perfil` | `<ProtectedRoute>` | `<MainLayout>` | `<Perfil/>` | Datos del usuario y vinculación con Telegram. |
| `/usuarios` | `<ProtectedRoute>` + `<AdminRoute>` | `<MainLayout>` | `<Usuarios/>` | Solo administradores. Crea usuarios y asigna roles. |
| `/404` | — | — | `<NotFound/>` | Solo se llega escribiendo la ruta. |
| `*` | — | — | `<Navigate to="/inicio" replace/>` | Catch-all. |

## Guards

### `<ProtectedRoute>` (`src/components/ProtectedRoute.tsx`)

Wrap de cualquier página que requiera sesión activa.

```tsx
export const ProtectedRoute = ({ children }: { children: ReactNode }) => {
    if (!getData<string>('token-user')) {
        return <Navigate to="/login" replace />;
    }
    return <>{children}</>;
};
```

**Tipo de verificación:** síncrona, basada en `localStorage.getItem('token-user')`. No hay decodificación ni validación de expiración del token. La protección real contra token expirado vive en el backend y se manifestaría como un 401 — ver [`architecture/authentication.md`](./authentication.md).

### `<GuestRoute>` (`src/components/GuestRoute.tsx`)

Inverso: bloquea `/login` si ya hay sesión activa (evita que un usuario autenticado vuelva al login).

```tsx
export const GuestRoute = ({ children }: { children: ReactNode }) => {
    if (getData<string>('token-user')) {
        return <Navigate to="/inicio" replace />;
    }
    return <>{children}</>;
};
```

### `<AdminRoute>` (`src/components/AdminRoute.tsx`)

Restringe una página a administradores. Va dentro de `<ProtectedPage>`.

- Si el usuario es administrador, muestra la página.
- Mientras se consulta `GET /api/auth/me`, no muestra nada.
- En otro caso, redirige a `/inicio`.

## Layout

`<MainLayout>` envuelve **todas** las rutas autenticadas. Renderiza `<Header>` + `<Sidebar>` + `<main>{children}</main>` + `<Footer>`. La página es el único `children` del layout.

```tsx
// src/layout/MainLayout.tsx
<div className="flex flex-col min-h-screen bg-gray-50">
  <Header />
  <div className="flex flex-1">
    <Sidebar />
    <main className="flex-1 p-4 sm:p-6 lg:p-8">
      {children}
    </main>
  </div>
  <Footer />
</div>
```

## Asimetrías conocidas

1. **Ruta raíz inexistente.** No hay `<Route path="/" …/>`. Cualquier navegación a `/` cae en el catch-all y termina en `/inicio`.
2. **`/inicio` y no `/` o `/dashboard`.** El sidebar muestra "Dashboard" como label pero la ruta es `/inicio`. Cosmetico, pero confunde.
3. **El catch-all redirige a `/inicio`**, no a `/login`. Si un usuario sin sesión intenta una ruta protegida, el guard lo redirige a `/login`; si llega al catch-all es porque entró a una ruta desconocida **estando autenticado**, por eso `/inicio` tiene sentido.
4. **Las URLs inválidas no muestran la página 404.** Existe `<NotFound/>` en `/404`, pero el catch-all redirige a `/inicio`.

## Lo que no se usa (deliberadamente)

- `createBrowserRouter` + `loader`/`action` (Data Router API).
- Rutas anidadas (`<Outlet/>`). `App.tsx` usa el componente local `<ProtectedPage>`, que combina `<ProtectedRoute>` y `<MainLayout>`.
- `React.lazy` + `<Suspense>` para code-splitting.
- `useParams` / `useSearchParams` (no hay rutas dinámicas).
- `useNavigate` con state complejo.

## Cómo añadir una nueva ruta

1. Crear la página en `src/pages/<Nombre>.tsx`.
2. Importar en `src/App.tsx`.
3. Añadir `<Route>` dentro de `<Routes>`:
   ```tsx
   <Route path="/<path>" element={
     <ProtectedPage><Nombre/></ProtectedPage>
   }/>
   ```
   Si es solo para administradores, envolver la página en `<AdminRoute>` dentro de `<ProtectedPage>`.
4. Si la página debe aparecer en el sidebar, añadir el link en `src/layout/Sidebar.tsx`.
5. Si necesita ícono, importarlo de `lucide-react`. Ver [`conventions/icons.md`](../conventions/icons.md).

## Mejora recomendada

Migrar a `createBrowserRouter` con un `<RootLayout>` que anide todas las rutas autenticadas:

```tsx
// futuro: src/routes/index.tsx
const router = createBrowserRouter([
  { path: '/login', element: <GuestRoute><Login/></GuestRoute> },
  {
    element: <ProtectedRoute><MainLayout/></ProtectedRoute>,  // outlet
    children: [
      { path: '/inicio', element: <Home/> },
      { path: '/categorias', element: <Categorias/> },
      // …
    ],
  },
  { path: '*', element: <Navigate to="/inicio" replace/> },
]);
```

Esto eliminaría la repetición de `<ProtectedPage>` y permitiría lazy loading con `lazy: () => import('./pages/Categorias')`.

> Documentado como mejora. No aplicar sin acuerdo del equipo.
