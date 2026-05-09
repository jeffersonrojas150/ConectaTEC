import { createContext, useContext, useState, ReactNode } from 'react';

// ─── Tipos ────────────────────────────────────────────────────────────────────
export type UserRole = 'student' | 'tutor';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  university: string;
  initials: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  university: string;
}

// ─── Usuarios mock pre-cargados ───────────────────────────────────────────────
const MOCK_USERS: (AuthUser & { password: string })[] = [
  {
    id: 'u1',
    name: 'Estudiante Demo',
    email: 'estudiante@pucp.edu.pe',
    password: '123456',
    role: 'student',
    university: 'PUCP',
    initials: 'ED',
  },
  {
    id: 'u2',
    name: 'Carlos Mendoza',
    email: 'carlos@pucp.edu.pe',
    password: '123456',
    role: 'tutor',
    university: 'PUCP',
    initials: 'CM',
  },
  {
    id: 'u3',
    name: 'Andrea Silva',
    email: 'andrea@upc.edu.pe',
    password: '123456',
    role: 'tutor',
    university: 'UPC',
    initials: 'AS',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
}

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  // Base mutable de usuarios (incluye los que se registren en la sesión)
  const [usersDb, setUsersDb] = useState(MOCK_USERS);

  const login = async (email: string, password: string) => {
    // Simula latencia de red
    await new Promise(r => setTimeout(r, 600));

    const found = usersDb.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!found) {
      return { ok: false, error: 'Correo o contraseña incorrectos.' };
    }

    const { password: _, ...authUser } = found;
    setUser(authUser);
    return { ok: true };
  };

  const register = async (data: RegisterData) => {
    await new Promise(r => setTimeout(r, 700));

    const exists = usersDb.some(
      u => u.email.toLowerCase() === data.email.toLowerCase()
    );

    if (exists) {
      return { ok: false, error: 'Ya existe una cuenta con ese correo.' };
    }

    const newUser = {
      id: `u${Date.now()}`,
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role,
      university: data.university,
      initials: getInitials(data.name),
    };

    setUsersDb(prev => [...prev, newUser]);

    const { password: _, ...authUser } = newUser;
    setUser(authUser);
    return { ok: true };
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}