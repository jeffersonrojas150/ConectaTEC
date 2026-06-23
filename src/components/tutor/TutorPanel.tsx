import { useState, useCallback } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import {
  Calendar, History, LayoutDashboard, DollarSign, Star,
  Users, CheckCircle2, Clock, XCircle, CalendarClock, Save,
  Info, MessageCircle, ChevronRight, UserCircle, Plus, X as XIcon,
  Video, ExternalLink,
} from 'lucide-react';
import { subjects, universities } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { ChatModal, chatStore, getStoreKey } from '../shared/ChatModal';
import { LearningSession, useAppData } from '../../context/AppDataContext';

// ─── Config grilla horario ────────────────────────────────────────────────────
const HOURS = [
  '08:00','09:00','10:00','11:00','12:00',
  '13:00','14:00','15:00','16:00','17:00',
  '18:00','19:00','20:00',
];
const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function getWeekDates(): string[] {
  const today = new Date();
  const monday = new Date(today);
  const diff = today.getDay() === 0 ? -6 : 1 - today.getDay();
  monday.setDate(today.getDate() + diff);
  return DAYS.map((_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' });
  });
}
const WEEK_DATES = getWeekDates();

function buildInitialBlocked(): Record<string, Set<string>> {
  const b: Record<string, Set<string>> = {};
  DAYS.forEach(day => { b[day] = new Set(); });
  return b;
}

// ─── Estudiantes mock para el panel de mensajes ───────────────────────────────
// Extraídos de las sesiones mock — son los alumnos que tiene el tutor
const MOCK_STUDENTS = [
  { id: 'u-mq', name: 'María Q.',  initials: 'MQ', course: 'Cálculo II',     lastSeen: 'Hace 5 min'  },
  { id: 'u-dp', name: 'Diego P.',  initials: 'DP', course: 'Cálculo I',      lastSeen: 'Hace 1 hora' },
  { id: 'u-la', name: 'Lucía A.',  initials: 'LA', course: 'Álgebra Lineal', lastSeen: 'Ayer'        },
  { id: 'u-bt', name: 'Bruno T.',  initials: 'BT', course: 'Cálculo II',     lastSeen: 'Hace 2 días' },
  { id: 'u-pm', name: 'Paula M.',  initials: 'PM', course: 'Álgebra Lineal', lastSeen: 'Hace 3 días' },
];

// ─── Componente principal ─────────────────────────────────────────────────────
export function TutorPanel() {
  const { user } = useAuth();
  const { tutors, sessions, getTutorForUser } = useAppData();
  const { pathname } = useLocation();
  const loggedTutor = getTutorForUser(user) ?? tutors[0];
  const tutorSessions = sessions.filter(s => s.tutorId === loggedTutor.id);

  const view = pathname.endsWith('/historial') ? 'history'
    : pathname.endsWith('/calendario')         ? 'calendar'
    : pathname.endsWith('/horario')            ? 'schedule'
    : pathname.endsWith('/mensajes')           ? 'messages'
    : pathname.endsWith('/perfil')             ? 'profile'
    : 'dashboard';

  // Stats
  const totalEarnings = tutorSessions.filter(s => s.status === 'completed').reduce((a, s) => a + s.earnings, 0);
  const upcoming  = tutorSessions.filter(s => s.status === 'upcoming');
  const completed = tutorSessions.filter(s => s.status === 'completed');
  const avgRating = completed.length
    ? (completed.reduce((a, s) => a + (s.rating ?? 0), 0) / completed.length).toFixed(1)
    : '—';

  // Horario
  const [blocked, setBlocked] = useState<Record<string, Set<string>>>(buildInitialBlocked);
  const [saved, setSaved]     = useState(false);
  const [saving, setSaving]   = useState(false);

  const toggleBlock = useCallback((day: string, hour: string) => {
    setSaved(false);
    setBlocked(prev => {
      const next = { ...prev, [day]: new Set(prev[day]) };
      if (next[day].has(hour)) next[day].delete(hour); else next[day].add(hour);
      return next;
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 700));
    setSaving(false);
    setSaved(true);
  };

  const blockedCount   = Object.values(blocked).reduce((a, s) => a + s.size, 0);
  const availableCount = DAYS.length * HOURS.length - blockedCount;

  // Chat
  // Tutor logueado → usamos el primer tutor del mock (en una app real sería el tutor autenticado)
  // Perfil editable — inicializado con datos del tutor mock
  const [profileForm, setProfileForm] = useState({
    name:        loggedTutor.name,
    bio:         loggedTutor.bio,
    university:  loggedTutor.university,
    career:      loggedTutor.career,
    cycle:       loggedTutor.cycle,
    status:      'studying' as 'studying' | 'graduated',
    hourlyRate:  loggedTutor.hourlyRate,
    subjects:    [...loggedTutor.subjects],
    specialties: [...loggedTutor.specialties],
  });
  const [newSpecialty, setNewSpecialty] = useState('');
  const [profileSaved, setProfileSaved]   = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);

  const handleProfileSave = async () => {
    setProfileSaving(true);
    await new Promise(r => setTimeout(r, 700));
    setProfileSaving(false);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const toggleSubject = (s: string) => {
    setProfileSaved(false);
    setProfileForm(prev => ({
      ...prev,
      subjects: prev.subjects.includes(s)
        ? prev.subjects.filter(x => x !== s)
        : [...prev.subjects, s],
    }));
  };

  const addSpecialty = () => {
    const v = newSpecialty.trim();
    if (!v || profileForm.specialties.includes(v)) return;
    setProfileForm(prev => ({ ...prev, specialties: [...prev.specialties, v] }));
    setNewSpecialty('');
    setProfileSaved(false);
  };

  const removeSpecialty = (s: string) => {
    setProfileForm(prev => ({ ...prev, specialties: prev.specialties.filter(x => x !== s) }));
    setProfileSaved(false);
  };
  const [activeStudent, setActiveStudent] = useState<typeof MOCK_STUDENTS[0] | null>(null);
  const [chatOpen, setChatOpen] = useState(false);

  const openChat = (student: typeof MOCK_STUDENTS[0]) => {
    setActiveStudent(student);
    setChatOpen(true);
  };

  // Número de mensajes no leídos (conversaciones con mensajes)
  const unreadCount = MOCK_STUDENTS.filter(s =>
    (chatStore[getStoreKey(s.id, loggedTutor.id)]?.length ?? 0) > 0
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#0F172A] mb-1">Panel del tutor</h1>
        <p className="text-[#64748B]">
          Hola, <span className="font-semibold text-[#0F172A]">{user?.name.split(' ')[0]}</span> —
          gestiona tus sesiones, horario y ganancias.
        </p>
      </div>

      {/* Nav tabs */}
      <nav className="flex gap-1 mb-8 border-b border-[#E2E8F0] overflow-x-auto">
        {[
          { to: '/panel',            label: 'Resumen',    icon: LayoutDashboard, key: 'dashboard', badge: 0          },
          { to: '/panel/historial',  label: 'Historial',  icon: History,         key: 'history',   badge: 0          },
          { to: '/panel/calendario', label: 'Calendario', icon: Calendar,        key: 'calendar',  badge: 0          },
          { to: '/panel/horario',    label: 'Mi horario', icon: CalendarClock,   key: 'schedule',  badge: 0          },
          { to: '/panel/mensajes',   label: 'Mensajes',   icon: MessageCircle,   key: 'messages',  badge: unreadCount },
          { to: '/panel/perfil',    label: 'Mi perfil',  icon: UserCircle,      key: 'profile',   badge: 0           },
        ].map(({ to, label, icon: Icon, key, badge }) => (
          <NavLink
            key={to} to={to} end
            className={() =>
              `relative inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap -mb-px ${
                view === key
                  ? 'border-[#1B4EBF] text-[#1B4EBF]'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`
            }
          >
            <Icon className="w-4 h-4" /> {label}
            {badge > 0 && (
              <span className="absolute top-2 right-1 w-4 h-4 bg-[#F97316] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── DASHBOARD ── */}
      {view === 'dashboard' && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Stat icon={DollarSign}   label="Ganancias del mes"  value={`S/ ${totalEarnings}`} color="bg-[#DCFCE7] text-[#16A34A]" />
            <Stat icon={Users}        label="Sesiones próximas"  value={upcoming.length}        color="bg-[#EEF4FF] text-[#1B4EBF]" />
            <Stat icon={Star}         label="Calificación media" value={avgRating}              color="bg-[#FFF4EC] text-[#F97316]" />
            <Stat icon={CheckCircle2} label="Completadas"        value={completed.length}       color="bg-[#F0F9FF] text-[#0284C7]" />
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">Próximas sesiones</h2>
            {upcoming.length === 0
              ? <p className="text-sm text-[#64748B]">No tienes sesiones próximas.</p>
              : <div className="divide-y divide-[#E2E8F0]">{upcoming.map(s => <SessionRow key={s.id} session={s} />)}</div>
            }
          </div>
        </>
      )}

      {/* ── HISTORIAL ── */}
      {view === 'history' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
          <h2 className="text-lg font-bold text-[#0F172A] mb-4">Historial de sesiones</h2>
          <div className="divide-y divide-[#E2E8F0]">
            {tutorSessions.map(s => <SessionRow key={s.id} session={s} />)}
          </div>
        </div>
      )}

      {/* ── CALENDARIO ── */}
      {view === 'calendar' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
          <h2 className="text-lg font-bold text-[#0F172A] mb-4">Mi calendario</h2>
          <p className="text-sm text-[#64748B] mb-6">Vista de tus próximos compromisos.</p>
          {upcoming.length === 0
            ? <p className="text-sm text-[#64748B]">No tienes sesiones próximas.</p>
            : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcoming.map(s => (
                  <div key={s.id} className="border border-[#E2E8F0] rounded-xl p-4">
                    <div className="text-xs font-semibold text-[#1B4EBF] mb-1">{s.date}</div>
                    <div className="text-sm font-bold text-[#0F172A]">{s.course}</div>
                    <div className="text-xs text-[#64748B] mt-1">{s.time} · {s.duration} min</div>
                    <div className="text-xs text-[#64748B] mt-2">Con {s.studentName}</div>
                  </div>
                ))}
              </div>
            )
          }
        </div>
      )}

      {/* ── HORARIO ── */}
      {view === 'schedule' && (
        <div className="space-y-5">
          <div className="bg-[#FFF4EC] border border-[#FED7AA] rounded-2xl px-5 py-3 flex items-start gap-3">
            <Info className="w-4 h-4 text-[#F97316] mt-0.5 flex-shrink-0" />
            <p className="text-sm text-[#92400E]">
              Marca los bloques en los que <strong>no estarás disponible</strong>.
              Los bloques sin marcar aparecerán como disponibles para los estudiantes.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 text-center">
              <div className="text-2xl font-extrabold text-[#16A34A]">{availableCount}</div>
              <div className="text-xs text-[#64748B] mt-0.5">bloques disponibles</div>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 text-center">
              <div className="text-2xl font-extrabold text-[#DC2626]">{blockedCount}</div>
              <div className="text-xs text-[#64748B] mt-0.5">bloques bloqueados</div>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 text-center col-span-2 sm:col-span-1">
              <div className="text-2xl font-extrabold text-[#1B4EBF]">
                S/ {(availableCount * loggedTutor.hourlyRate / HOURS.length).toFixed(0)}
              </div>
              <div className="text-xs text-[#64748B] mt-0.5">potencial semanal</div>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-[#334155] flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#1B4EBF]" /> Disponibilidad semanal
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => { setBlocked(buildInitialBlocked()); setSaved(false); }}
                  className="text-xs text-[#64748B] px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:border-[#1B4EBF] hover:text-[#1B4EBF] transition-all"
                >
                  Limpiar todo
                </button>
                <button
                  onClick={() => {
                    const all: Record<string, Set<string>> = {};
                    DAYS.forEach(d => { all[d] = new Set(HOURS); });
                    setBlocked(all); setSaved(false);
                  }}
                  className="text-xs text-[#64748B] px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:border-[#DC2626] hover:text-[#DC2626] transition-all"
                >
                  Bloquear todo
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 mb-4 text-xs text-[#64748B]">
              {[
                { bg: 'bg-[#DCFCE7] border border-[#16A34A]/30', label: 'Disponible' },
                { bg: 'bg-[#FEE2E2] border border-[#DC2626]/20', label: 'No disponible' },
              ].map(({ bg, label }) => (
                <span key={label} className="flex items-center gap-1.5">
                  <span className={`w-3 h-3 rounded ${bg}`} /> {label}
                </span>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="w-14 pb-3 text-xs font-semibold text-[#94A3B8] text-left pr-2">Hora</th>
                    {DAYS.map((day, i) => (
                      <th key={day} className="pb-3 text-center min-w-[52px]">
                        <div className="text-xs font-bold text-[#0F172A]">{day}</div>
                        <div className="text-[10px] text-[#94A3B8]">{WEEK_DATES[i]}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {HOURS.map(hour => (
                    <tr key={hour} className="border-t border-[#F1F5F9]">
                      <td className="py-1 pr-2 text-xs text-[#94A3B8] font-medium">{hour}</td>
                      {DAYS.map(day => {
                        const isBlocked = blocked[day]?.has(hour) ?? false;
                        return (
                          <td key={day} className="py-0.5 px-0.5 text-center">
                            <button
                              onClick={() => toggleBlock(day, hour)}
                              className={`w-full h-8 rounded-lg text-[10px] font-bold transition-all duration-100 ${
                                isBlocked
                                  ? 'bg-[#FEE2E2] text-[#DC2626] hover:bg-[#DC2626] hover:text-white border border-[#DC2626]/20'
                                  : 'bg-[#DCFCE7] text-[#16A34A] hover:bg-[#BBF7D0] border border-[#16A34A]/20'
                              }`}
                            >
                              {isBlocked ? '✕' : '✓'}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 flex-wrap">
              <p className="text-xs text-[#94A3B8]">
                {blockedCount === 0 ? 'Sin bloques bloqueados — todos los horarios están disponibles.'
                  : `${blockedCount} bloque${blockedCount !== 1 ? 's' : ''} bloqueado${blockedCount !== 1 ? 's' : ''}.`}
              </p>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 bg-[#1B4EBF] hover:bg-[#1338A0] disabled:opacity-70 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all"
              >
                {saving
                  ? <><Clock className="w-4 h-4 animate-spin" /> Guardando...</>
                  : <><Save className="w-4 h-4" /> Guardar horario</>
                }
              </button>
            </div>

            {saved && (
              <div className="mt-4 flex items-center gap-2 bg-[#DCFCE7] border border-[#16A34A]/20 text-[#16A34A] text-sm font-semibold px-4 py-3 rounded-xl">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                ¡Horario guardado! Los estudiantes verán tu disponibilidad actualizada.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── MENSAJES ── */}
      {view === 'messages' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E8F0]">
            <h2 className="text-lg font-bold text-[#0F172A]">Mensajes</h2>
            <p className="text-sm text-[#64748B]">Conversaciones con tus estudiantes.</p>
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {MOCK_STUDENTS.map(student => {
              const key      = getStoreKey(student.id, loggedTutor.id);
              const msgs     = chatStore[key] ?? [];
              const lastMsg  = msgs[msgs.length - 1];
              const hasChat  = msgs.length > 0;

              return (
                <button
                  key={student.id}
                  onClick={() => openChat(student)}
                  className="w-full flex items-center gap-4 px-6 py-4 hover:bg-[#F8FAFC] transition-colors text-left"
                >
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div className="w-12 h-12 rounded-full bg-[#1B4EBF] text-white text-sm font-bold flex items-center justify-center">
                      {student.initials}
                    </div>
                    {hasChat && (
                      <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-[#F97316] border-2 border-white rounded-full" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-sm font-bold text-[#0F172A]">{student.name}</span>
                      <span className="text-xs text-[#94A3B8]">{student.lastSeen}</span>
                    </div>
                    <div className="text-xs text-[#64748B] truncate">
                      {lastMsg
                        ? lastMsg.text
                        : <span className="italic">Curso: {student.course}</span>
                      }
                    </div>
                  </div>

                  {/* Chevron */}
                  <ChevronRight className="w-4 h-4 text-[#CBD5E1] flex-shrink-0" />
                </button>
              );
            })}
          </div>

          {/* Estado vacío si no hay nadie */}
          {MOCK_STUDENTS.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center px-6">
              <div className="w-14 h-14 rounded-2xl bg-[#EEF4FF] flex items-center justify-center mb-3">
                <MessageCircle className="w-7 h-7 text-[#1B4EBF]" />
              </div>
              <p className="text-sm font-bold text-[#0F172A] mb-1">Sin mensajes aún</p>
              <p className="text-xs text-[#64748B]">Cuando los estudiantes te escriban, aparecerán aquí.</p>
            </div>
          )}
        </div>
      )}

      {/* ── PERFIL ── */}
      {view === 'profile' && (
        <div className="space-y-5 max-w-3xl">

          {/* Avatar + estado online */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex items-center gap-5">
            <div className="relative">
              <img
                src={loggedTutor.photo}
                alt={profileForm.name}
                className="w-20 h-20 rounded-2xl object-cover"
              />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#16A34A] border-2 border-white" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#0F172A]">{profileForm.name}</h2>
              <p className="text-sm text-[#64748B]">{profileForm.university} · {profileForm.career}</p>
              <span className={`inline-flex items-center gap-1 mt-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                profileForm.status === 'studying'
                  ? 'bg-[#EEF4FF] text-[#1B4EBF]'
                  : 'bg-[#DCFCE7] text-[#16A34A]'
              }`}>
                {profileForm.status === 'studying' ? '📚 Estudiando actualmente' : '🎓 Egresado'}
              </span>
            </div>
          </div>

          {/* Información personal */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-5">
            <h3 className="text-sm font-bold text-[#334155] uppercase tracking-wider">Información personal</h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Nombre completo</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={e => { setProfileForm(p => ({ ...p, name: e.target.value })); setProfileSaved(false); }}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF] transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Universidad</label>
                <select
                  value={profileForm.university}
                  onChange={e => { setProfileForm(p => ({ ...p, university: e.target.value })); setProfileSaved(false); }}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF] transition-all"
                >
                  {universities.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Carrera</label>
                <input
                  type="text"
                  value={profileForm.career}
                  onChange={e => { setProfileForm(p => ({ ...p, career: e.target.value })); setProfileSaved(false); }}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF] transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Estado académico</label>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { value: 'studying',  label: '📚 Estudiando' },
                    { value: 'graduated', label: '🎓 Egresado'   },
                  ] as const).map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => { setProfileForm(p => ({ ...p, status: value })); setProfileSaved(false); }}
                      className={`py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                        profileForm.status === value
                          ? 'bg-[#EEF4FF] border-[#1B4EBF] text-[#1B4EBF]'
                          : 'bg-white border-[#E2E8F0] text-[#64748B] hover:border-[#1B4EBF]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {profileForm.status === 'studying' && (
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Ciclo actual</label>
                  <select
                    value={profileForm.cycle}
                    onChange={e => { setProfileForm(p => ({ ...p, cycle: e.target.value })); setProfileSaved(false); }}
                    className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF] transition-all"
                  >
                    {['1er ciclo','2do ciclo','3er ciclo','4to ciclo','5to ciclo','6to ciclo','7mo ciclo','8vo ciclo','9no ciclo','10mo ciclo'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className={profileForm.status === 'studying' ? '' : 'sm:col-span-2'}>
                <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Tarifa por hora (S/)</label>
                <input
                  type="number"
                  min={10} max={200}
                  value={profileForm.hourlyRate}
                  onChange={e => { setProfileForm(p => ({ ...p, hourlyRate: Number(e.target.value) })); setProfileSaved(false); }}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1.5">Descripción / Bio</label>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={e => { setProfileForm(p => ({ ...p, bio: e.target.value })); setProfileSaved(false); }}
                className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] resize-none focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF] transition-all"
              />
            </div>
          </div>

          {/* Cursos que enseña */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#334155] uppercase tracking-wider mb-1">Cursos que enseñas</h3>
              <p className="text-xs text-[#94A3B8]">Selecciona los cursos en los que puedes ayudar a los estudiantes.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {subjects.map(s => {
                const active = profileForm.subjects.includes(s);
                return (
                  <button
                    key={s}
                    onClick={() => toggleSubject(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      active
                        ? 'bg-[#1B4EBF] text-white border-[#1B4EBF]'
                        : 'bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#1B4EBF] hover:text-[#1B4EBF]'
                    }`}
                  >
                    {active ? '✓ ' : ''}{s}
                  </button>
                );
              })}
            </div>
            {profileForm.subjects.length === 0 && (
              <p className="text-xs text-[#F97316]">⚠ Selecciona al menos un curso.</p>
            )}
          </div>

          {/* Especialidades */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#334155] uppercase tracking-wider mb-1">Especialidades</h3>
              <p className="text-xs text-[#94A3B8]">Temas específicos en los que destacas.</p>
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {profileForm.specialties.map(s => (
                <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155]">
                  {s}
                  <button onClick={() => removeSpecialty(s)} className="text-[#94A3B8] hover:text-[#DC2626] transition-colors">
                    <XIcon className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSpecialty}
                onChange={e => setNewSpecialty(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSpecialty(); }}}
                placeholder="Ej: Derivadas implícitas..."
                className="flex-1 px-4 py-2 border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF] transition-all"
              />
              <button
                onClick={addSpecialty}
                disabled={!newSpecialty.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#EEF4FF] text-[#1B4EBF] text-sm font-semibold rounded-xl hover:bg-[#1B4EBF] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <Plus className="w-4 h-4" /> Agregar
              </button>
            </div>
          </div>

          {/* Guardar */}
          <div className="flex items-center justify-between gap-4 flex-wrap pb-8">
            {profileSaved && (
              <div className="flex items-center gap-2 bg-[#DCFCE7] border border-[#16A34A]/20 text-[#16A34A] text-sm font-semibold px-4 py-2.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                ¡Perfil actualizado correctamente!
              </div>
            )}
            {!profileSaved && <div />}
            <button
              onClick={handleProfileSave}
              disabled={profileSaving || profileForm.subjects.length === 0}
              className="inline-flex items-center gap-2 bg-[#1B4EBF] hover:bg-[#1338A0] disabled:opacity-60 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-all"
            >
              {profileSaving
                ? <><Clock className="w-4 h-4 animate-spin" /> Guardando...</>
                : <><Save className="w-4 h-4" /> Guardar cambios</>
              }
            </button>
          </div>
        </div>
      )}

      {/* Chat modal */}
      {activeStudent && (
        <ChatModal
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
          perspective="tutor"
          tutor={{
            id: loggedTutor.id,
            name: loggedTutor.name,
            photo: loggedTutor.photo,
            university: loggedTutor.university,
            availableNow: loggedTutor.availableNow,
          }}
          student={activeStudent}
        />
      )}
    </div>
  );
}

// ─── Sub-componentes ──────────────────────────────────────────────────────────
function Stat({ icon: Icon, label, value, color }: {
  icon: any; label: string; value: string | number; color: string;
}) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-2xl font-extrabold text-[#0F172A]">{value}</div>
      <div className="text-xs text-[#64748B] mt-0.5">{label}</div>
    </div>
  );
}

function SessionRow({ session: s }: { session: LearningSession }) {
  const statusMap = {
    completed:   { label: 'Completada', icon: CheckCircle2, cls: 'text-[#16A34A] bg-[#DCFCE7]' },
    upcoming:    { label: 'Próxima',    icon: Clock,        cls: 'text-[#1B4EBF] bg-[#EEF4FF]' },
    cancelled:   { label: 'Cancelada',  icon: XCircle,      cls: 'text-[#DC2626] bg-[#FEE2E2]' },
    in_progress: { label: 'En curso',   icon: Clock,        cls: 'text-[#F97316] bg-[#FFF4EC]' },
  } as const;
  const st = statusMap[s.status];
  const Icon = st.icon;
  const canJoin = s.status === 'upcoming' || s.status === 'in_progress';
  return (
    <div className="flex items-center gap-4 py-4 flex-wrap sm:flex-nowrap">
      <div className="w-10 h-10 rounded-full bg-[#1B4EBF] text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
        {s.studentInitials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-[#0F172A]">{s.studentName} · {s.course}</div>
        <div className="text-xs text-[#64748B]">{s.date} · {s.time} · {s.duration} min</div>
      </div>
      <div className="flex items-center gap-2 flex-wrap justify-end">
        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${st.cls}`}>
          <Icon className="w-3 h-3" /> {st.label}
        </span>
        {canJoin && (
          <>
            <Link to={`/sesion/${s.id}`} className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#1B4EBF] text-white hover:bg-[#1338A0]">
              <Video className="w-3.5 h-3.5" /> Entrar
            </Link>
            <a href={s.meetUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-[#334155] hover:border-[#1B4EBF] hover:text-[#1B4EBF]">
              <ExternalLink className="w-3.5 h-3.5" /> Meet
            </a>
          </>
        )}
        <div className="text-sm font-bold text-[#0F172A] w-16 text-right flex-shrink-0">
          S/ {s.earnings}
        </div>
      </div>
    </div>
  );
}
