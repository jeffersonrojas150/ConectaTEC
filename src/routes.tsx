import { createBrowserRouter, Outlet, Navigate } from 'react-router';
import { Navbar } from './components/shared/Navbar';
import { Footer } from './components/shared/Footer';
import { LandingPage } from './components/landing/LandingPage';
import { SearchPage } from './components/student/SearchPage';
import { TutorProfilePage } from './components/student/TutorProfilePage';
import { BookingPage } from './components/student/BookingPage';
import { StudentPanel } from './components/student/StudentPanel';
import { TutorPanel } from './components/tutor/TutorPanel';
import { RoleGuard } from './components/auth/RoleGuard';
import { VideoSessionPage } from './components/shared/VideoSessionPage';

function Layout() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function PanelLayout() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      // Landing — todos pueden verla, la misma maneja la lógica de rol internamente
      { index: true, Component: LandingPage },

      // Rutas de estudiante — guests pueden ver pero no interactuar
      {
        path: 'buscar',
        element: (
          <RoleGuard allow="student" allowGuest>
            <SearchPage />
          </RoleGuard>
        ),
      },
      {
        path: 'tutor/:id',
        element: (
          <RoleGuard allow="student" allowGuest>
            <TutorProfilePage />
          </RoleGuard>
        ),
      },
      {
        path: 'reservar/:id',
        element: (
          // Reservar sí requiere sesión de estudiante
          <RoleGuard allow="student">
            <BookingPage />
          </RoleGuard>
        ),
      },
      {
        path: 'estudiante',
        element: <RoleGuard allow="student"><StudentPanel /></RoleGuard>,
      },
      {
        path: 'estudiante/historial',
        element: <RoleGuard allow="student"><StudentPanel /></RoleGuard>,
      },
      {
        path: 'estudiante/mensajes',
        element: <RoleGuard allow="student"><StudentPanel /></RoleGuard>,
      },
      {
        path: 'estudiante/perfil',
        element: <RoleGuard allow="student"><StudentPanel /></RoleGuard>,
      },
      {
        path: 'sesion/:sessionId',
        element: <RoleGuard allow="any"><VideoSessionPage /></RoleGuard>,
      },
    ],
  },
  {
    path: '/panel',
    Component: PanelLayout,
    children: [
      {
        index: true,
        element: (
          <RoleGuard allow="tutor">
            <TutorPanel />
          </RoleGuard>
        ),
      },
      {
        path: 'historial',
        element: (
          <RoleGuard allow="tutor">
            <TutorPanel />
          </RoleGuard>
        ),
      },
      {
        path: 'calendario',
        element: (
          <RoleGuard allow="tutor">
            <TutorPanel />
          </RoleGuard>
        ),
      },
      {
        path: 'horario',
        element: (
          <RoleGuard allow="tutor">
            <TutorPanel />
          </RoleGuard>
        ),
      },
      {
        path: 'mensajes',
        element: (
          <RoleGuard allow="tutor">
            <TutorPanel />
          </RoleGuard>
        ),
      },
      {
        path: 'perfil',
        element: (
          <RoleGuard allow="tutor">
            <TutorPanel />
          </RoleGuard>
        ),
      },
    ],
  },
  // Catch-all
  { path: '*', element: <Navigate to="/" replace /> },
]);
