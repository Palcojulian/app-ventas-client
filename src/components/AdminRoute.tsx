import { Navigate } from 'react-router-dom';
import { useUsuarioActual } from '../hooks/useUsuarioActual';

interface AdminRouteProps {
    children: React.ReactNode;
}

export const AdminRoute = ({ children }: AdminRouteProps) => {
    const { esAdmin, isPending } = useUsuarioActual();

    if (esAdmin) return children;
    if (isPending) return null;

    return <Navigate to="/inicio" replace />;
};
