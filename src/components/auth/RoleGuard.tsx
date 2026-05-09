import { Navigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';

/**
 * Redirige según rol:
 * - Si no hay sesión → allowGuest decide si pasa o redirige a '/'
 * - Si hay sesión y el rol no coincide → redirige al destino correcto
 */

interface RoleGuardProps {
  allow: 'student' | 'tutor' | 'any';
  children: React.ReactNode;
  allowGuest?: boolean; // si true, usuarios sin sesión pueden ver la página
}

export function RoleGuard({ allow, children, allowGuest = false }: RoleGuardProps) {
  const { user } = useAuth();

  // Sin sesión
  if (!user) {
    if (allowGuest) return <>{children}</>;
    return <Navigate to="/" replace />;
  }

  // Con sesión — verificar rol
  if (allow === 'any') return <>{children}</>;

  if (allow === 'student' && user.role === 'tutor') {
    return <Navigate to="/panel" replace />;
  }

  if (allow === 'tutor' && user.role === 'student') {
    return <Navigate to="/estudiante" replace />;
  }

  return <>{children}</>;
}