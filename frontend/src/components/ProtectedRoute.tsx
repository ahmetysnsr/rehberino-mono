import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Center, Loader } from '@mantine/core';

interface ProtectedRouteProps {
    allowedRoles?: string[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
    const { userId, userRole, loading } = useAuth();

    if (loading) {
        return <Center h="100vh"><Loader color="brand" size="lg" /></Center>;
    }

    if (!userId) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && allowedRoles.length > 0 && userRole && !allowedRoles.includes(userRole)) {
        return <Navigate to="/" replace />; // Unauthorized
    }

    return <Outlet />;
}
