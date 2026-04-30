import { Navigate } from 'react-router-dom';

interface RoleGuardProps {
    allowedRoles: string[];
    children: React.ReactNode;
}

export const RoleGuard = ({ allowedRoles, children }: RoleGuardProps) => {
    const currentRole = 'SUPERADMIN'; 

    if (!allowedRoles.includes(currentRole)) {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
};