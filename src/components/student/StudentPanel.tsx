import { useState } from 'react';
import { NavLink, useLocation, Link } from 'react-router';
import {
  LayoutDashboard, History, UserCircle, Star, BookOpen,
  CheckCircle2, Clock, XCircle, Search, Calendar,
  Save, User, Mail, GraduationCap, Info, MessageCircle, ChevronRight,
  Video, ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { universities, institutes } from '../../data/mockData';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { ChatModal, chatStore, getStoreKey } from '../shared/ChatModal';
import { LearningSession, useAppData } from '../../context/AppDataContext';

// ─── Sesiones mock del estudiante ─────────────────────────────────────────────
const STUDENT_SESSIONS = [
  { id: 'ss1', tutorId: '1', tutorName: 'Carlos Mendoza',  tutorPhoto: 'https://i.pravatar.cc/200?img=12', course: 'Cálculo II',           date: '2026-05-09', time: '18:00', duration: 60,  paid: 35,  status: 'upcoming'   as const },
  { id: 'ss2', tutorId: '4', tutorName: 'Sofía Rojas',     tutorPhoto: 'https://i.pravatar.cc/200?img=49', course: 'Estadística',           date: '2026-05-12', time: '16:00', duration: 90,  paid: 57,  status: 'upcoming'   as const },
  { id: 'ss3', tutorId: '2', tutorName: 'Andrea Silva',    tutorPhoto: 'https://i.pravatar.cc/200?img=47', course: 'Programación I',        date: '2026-05-01', time: '19:00', duration: 60,  paid: 40,  status: 'completed'  as const, rating: 5 },
  { id: 'ss4', tutorId: '3', tutorName: 'Renato Vargas',   tutorPhoto: 'https://i.pravatar.cc/200?img=33', course: 'Física I',              date: '2026-04-25', time: '17:00', duration: 60,  paid: 30,  status: 'completed'  as const, rating: 4 },
  { id: 'ss5', tutorId: '7', tutorName: 'Luis Huamán',     tutorPhoto: 'https://i.pravatar.cc/200?img=57', course: 'Electrónica Básica',    date: '2026-04-18', time: '15:00', duration: 90,  paid: 45,  status: 'completed'  as const, rating: 5 },
  { id: 'ss6', tutorId: '1', tutorName: 'Carlos Mendoza',  tutorPhoto: 'https://i.pravatar.cc/200?img=12', course: 'Cálculo I',             date: '2026-04-10', time: '20:00', duration: 60,  paid: 35,  status: 'cancelled'  as const },
];

type InstitutionType = 'university' | 'institute';

// ─── Componente principal ─────────────────────────────────────────────────────
export function StudentPanel() {
  const { user } = useAuth();
  const { tutors, sessions, rateSession } = useAppData();
  const { pathname } = useLocation();

  const view = pathname.endsWith('/historial') ? 'history'
    : pathname.endsWith('/perfil')             ? 'profile'
    : pathname.endsWith('/mensajes')           ? 'messages'
    : 'dashboard';

  // Stats
  const studentSessions = sessions.filter(s => s.studentId === user?.id);
  const upcoming  = studentSessions.filter(s => s.status === 'upcoming');
  const completed = studentSessions.filter(s => s.status === 'completed');
  const totalPaid = completed.reduce((a, s) => a + s.paid, 0);
  const avgRating = completed.filter(s => s.rating).length
    ? (completed.reduce((a, s) => a + (s.rating ?? 0), 0) / completed.length).toFixed(1)
    : '—';

  // Chat con tutores
  const [activeTutor, setActiveTutor]   = useState<typeof tutors[0] | null>(null);
  const [chatOpen, setChatOpen]         = useState(false);

  // Tutores únicos con los que el estudiante ha tenido sesiones
  const sessionTutors = [...new Map(studentSessions.map(s => [s.tutorId, s])).values()]
    .map(s => {
      const tutor = tutors.find(t => t.id === s.tutorId);
      return tutor ? { tutor, lastCourse: s.course } : null;
    })
    .filter(Boolean) as { tutor: typeof tutors[0]; lastCourse: string }[];

  // Contar conversaciones activas para el badge
  const activeChats = sessionTutors.filter(({ tutor }) =>
    (chatStore[getStoreKey(user?.id ?? 'guest', tutor.id)]?.length ?? 0) > 0
  ).length;
  const [instType, setInstType] = useState<InstitutionType>('university');
  const [profileForm, setProfileForm] = useState({
    name:       user?.name       ?? '',
    email:      user?.email      ?? '',
    university: user?.university ?? '',
    career:     '',
    cycle:      '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved,  setProfileSaved]  = useState(false);
  const [ratingSession, setRatingSession] = useState<LearningSession | null>(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingComment, setRatingComment] = useState('');

  const handleProfileSave = async () => {
    setProfileSaving(true);
    await new Promise(r => setTimeout(r, 700));
    setProfileSaving(false);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const institutionList = instType === 'university' ? universities : institutes;

  const submitRating = () => {
    if (!ratingSession || !user) return;
    rateSession({
      sessionId: ratingSession.id,
      rating: ratingValue,
      comment: ratingComment,
      studentName: user.name,
      studentInitials: user.initials,
    });
    setRatingSession(null);
    setRatingValue(5);
    setRatingComment('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#0F172A] mb-1">Mi espacio</h1>
        <p className="text-[#64748B]">
          Hola, <span className="font-semibold text-[#0F172A]">{user?.name.split(' ')[0]}</span> —
          revisa tus sesiones y actualiza tu perfil.
        </p>
      </div>

      {/* Nav tabs */}
      <nav className="flex gap-1 mb-8 border-b border-[#E2E8F0] overflow-x-auto">
        {[
          { to: '/estudiante',           label: 'Resumen',   icon: LayoutDashboard, key: 'dashboard' },
          { to: '/estudiante/historial', label: 'Historial', icon: History,         key: 'history'   },
          { to: '/estudiante/mensajes',  label: 'Mensajes',  icon: MessageCircle,   key: 'messages',  badge: activeChats },
          { to: '/estudiante/perfil',    label: 'Mi perfil', icon: UserCircle,      key: 'profile'   },
        ].map(({ to, label, icon: Icon, key, badge }: { to: string; label: string; icon: any; key: string; badge?: number }) => (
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
            {badge != null && badge > 0 && (
              <span className="absolute top-2 right-1 w-4 h-4 bg-[#F97316] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── DASHBOARD ── */}
      {view === 'dashboard' && (
        <div className="space-y-6">

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard icon={BookOpen}    label="Próximas sesiones" value={upcoming.length}    color="bg-[#EEF4FF] text-[#1B4EBF]" />
            <StatCard icon={CheckCircle2}label="Completadas"       value={completed.length}   color="bg-[#DCFCE7] text-[#16A34A]" />
            <StatCard icon={Star}        label="Tu rating promedio" value={avgRating}          color="bg-[#FFF4EC] text-[#F97316]" />
            <StatCard icon={GraduationCap} label="Total invertido"  value={`S/ ${totalPaid}`} color="bg-[#F0F9FF] text-[#0284C7]" />
          </div>

          {/* Próximas sesiones */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0F172A]">Próximas sesiones</h2>
              <Link to="/buscar" className="text-sm font-semibold text-[#1B4EBF] hover:underline flex items-center gap-1">
                <Search className="w-3.5 h-3.5" /> Buscar tutor
              </Link>
            </div>
            {upcoming.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-sm text-[#64748B] mb-3">No tienes sesiones próximas.</p>
                <Link to="/buscar" className="inline-flex items-center gap-2 bg-[#1B4EBF] text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-[#1338A0] transition-colors">
                  <Search className="w-4 h-4" /> Buscar un tutor
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {upcoming.map(s => <StudentSessionRow key={s.id} session={s} />)}
              </div>
            )}
          </div>

          {/* Tutores recientes */}
          {completed.length > 0 && (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#0F172A] mb-4">Tutores que ya tomaste</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {[...new Map(completed.map(s => [s.tutorId, s])).values()].map(s => {
                  const tutor = tutors.find(t => t.id === s.tutorId);
                  if (!tutor) return null;
                  return (
                    <Link
                      key={s.tutorId}
                      to={`/tutor/${s.tutorId}`}
                      className="flex items-center gap-3 p-3 rounded-xl border border-[#E2E8F0] hover:border-[#1B4EBF] hover:bg-[#F8FAFC] transition-all"
                    >
                      <ImageWithFallback src={tutor.photo} alt={tutor.name} className="w-10 h-10 rounded-xl object-cover" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-[#0F172A] truncate">{tutor.name}</div>
                        <div className="text-xs text-[#64748B]">{s.course}</div>
                      </div>
                      <span className="text-xs font-semibold text-[#1B4EBF]">Ver perfil →</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── HISTORIAL ── */}
      {view === 'history' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
          <h2 className="text-lg font-bold text-[#0F172A] mb-4">Historial de sesiones</h2>
          {studentSessions.length === 0 ? (
            <p className="text-sm text-[#64748B]">Aún no tienes sesiones registradas.</p>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {studentSessions.map(s => <StudentSessionRow key={s.id} session={s} showAll onRate={setRatingSession} />)}
            </div>
          )}
        </div>
      )}

      {/* ── MENSAJES ── */}
      {view === 'messages' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E8F0]">
            <h2 className="text-lg font-bold text-[#0F172A]">Mensajes</h2>
            <p className="text-sm text-[#64748B]">Tus conversaciones con tutores.</p>
          </div>

          {sessionTutors.length === 0 ? (
            // Estado vacío
            <div className="flex flex-col items-center justify-center py-20 text-center px-6">
              <div className="w-14 h-14 rounded-2xl bg-[#EEF4FF] flex items-center justify-center mb-3">
                <MessageCircle className="w-7 h-7 text-[#1B4EBF]" />
              </div>
              <p className="text-sm font-bold text-[#0F172A] mb-1">Sin conversaciones aún</p>
              <p className="text-xs text-[#64748B] mb-4">
                Cuando le escribas a un tutor, aparecerá aquí.
              </p>
              <Link
                to="/buscar"
                className="inline-flex items-center gap-2 bg-[#1B4EBF] text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-[#1338A0] transition-colors"
              >
                <Search className="w-4 h-4" /> Buscar tutores
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {sessionTutors.map(({ tutor, lastCourse }) => {
                const key     = getStoreKey(user?.id ?? 'guest', tutor.id);
                const msgs    = chatStore[key] ?? [];
                const lastMsg = msgs[msgs.length - 1];
                const hasChat = msgs.length > 0;

                return (
                  <button
                    key={tutor.id}
                    onClick={() => { setActiveTutor(tutor); setChatOpen(true); }}
                    className="w-full flex items-center gap-4 px-6 py-4 hover:bg-[#F8FAFC] transition-colors text-left"
                  >
                    {/* Foto tutor */}
                    <div className="relative flex-shrink-0">
                      <ImageWithFallback
                        src={tutor.photo}
                        alt={tutor.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      {tutor.availableNow && (
                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#16A34A] border-2 border-white rounded-full" />
                      )}
                      {hasChat && (
                        <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-[#F97316] border-2 border-white rounded-full" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-sm font-bold text-[#0F172A]">{tutor.name}</span>
                        {tutor.availableNow && (
                          <span className="text-[10px] font-semibold text-[#16A34A]">En línea</span>
                        )}
                      </div>
                      <div className="text-xs text-[#64748B] truncate">
                        {lastMsg
                          ? lastMsg.text
                          : <span className="italic">Curso: {lastCourse}</span>
                        }
                      </div>
                      <div className="text-[10px] text-[#94A3B8] mt-0.5">
                        {tutor.university} · {tutor.career}
                      </div>
                    </div>

                    <ChevronRight className="w-4 h-4 text-[#CBD5E1] flex-shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          {/* Sugerencia para contactar más tutores */}
          {sessionTutors.length > 0 && (
            <div className="px-6 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
              <p className="text-xs text-[#94A3B8]">¿Quieres hablar con otro tutor?</p>
              <Link
                to="/buscar"
                className="text-xs font-semibold text-[#1B4EBF] hover:underline flex items-center gap-1"
              >
                <Search className="w-3 h-3" /> Buscar tutores
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Chat modal */}
      {activeTutor && (
        <ChatModal
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
          perspective="student"
          tutor={{
            id:           activeTutor.id,
            name:         activeTutor.name,
            photo:        activeTutor.photo,
            university:   activeTutor.university,
            availableNow: activeTutor.availableNow,
          }}
        />
      )}
      {ratingSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setRatingSession(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-extrabold text-[#0F172A] mb-1">Calificar tutor</h2>
            <p className="text-sm text-[#64748B] mb-5">
              {ratingSession.tutorName} · {ratingSession.course}
            </p>

            <div className="flex items-center justify-center gap-2 mb-5">
              {Array.from({ length: 5 }).map((_, i) => {
                const value = i + 1;
                return (
                  <button key={value} onClick={() => setRatingValue(value)} className="p-1">
                    <Star className={`w-8 h-8 ${value <= ratingValue ? 'fill-[#F97316] text-[#F97316]' : 'text-[#CBD5E1]'}`} />
                  </button>
                );
              })}
            </div>

            <textarea
              rows={4}
              value={ratingComment}
              onChange={e => setRatingComment(e.target.value)}
              placeholder="Cuéntanos cómo fue la tutoría..."
              className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] resize-none focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF]"
            />

            <div className="flex justify-end gap-3 mt-5">
              <button onClick={() => setRatingSession(null)} className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#334155] hover:border-[#CBD5E1]">
                Cancelar
              </button>
              <button onClick={submitRating} className="px-4 py-2.5 rounded-xl bg-[#F97316] text-white text-sm font-semibold hover:bg-[#EA6C0A]">
                Guardar calificación
              </button>
            </div>
          </div>
        </div>
      )}
      {view === 'profile' && (
        <div className="space-y-5 max-w-2xl">

          {/* Avatar */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-[#1B4EBF] text-white text-xl font-extrabold flex items-center justify-center flex-shrink-0">
              {user?.initials}
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#0F172A]">{profileForm.name || user?.name}</h2>
              <p className="text-sm text-[#64748B]">{profileForm.email}</p>
              <span className="inline-flex items-center gap-1 mt-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EEF4FF] text-[#1B4EBF]">
                🎓 Estudiante
              </span>
            </div>
          </div>

          {/* Datos personales */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#334155] uppercase tracking-wider">Información personal</h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <ProfileField
                label="Nombre completo" icon={<User className="w-4 h-4 text-[#94A3B8]" />}
                value={profileForm.name}
                onChange={v => { setProfileForm(p => ({ ...p, name: v })); setProfileSaved(false); }}
                placeholder="Tu nombre completo"
              />
              <ProfileField
                label="Correo institucional" icon={<Mail className="w-4 h-4 text-[#94A3B8]" />}
                value={profileForm.email} type="email"
                onChange={v => { setProfileForm(p => ({ ...p, email: v })); setProfileSaved(false); }}
                placeholder="tu@universidad.edu.pe"
              />
            </div>

            {/* Tipo institución */}
            <div>
              <p className="text-sm font-semibold text-[#334155] mb-2">Tipo de institución</p>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { value: 'university', label: '🎓 Universidad'       },
                  { value: 'institute',  label: '🔧 Instituto técnico' },
                ] as const).map(({ value, label }) => (
                  <button key={value} type="button"
                    onClick={() => { setInstType(value); setProfileForm(p => ({ ...p, university: '' })); setProfileSaved(false); }}
                    className={`py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                      instType === value
                        ? 'bg-[#EEF4FF] border-[#1B4EBF] text-[#1B4EBF]'
                        : 'bg-white border-[#E2E8F0] text-[#64748B] hover:border-[#1B4EBF]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {/* Institución */}
              <div>
                <label className="block text-sm font-semibold text-[#334155] mb-1.5">
                  {instType === 'university' ? 'Universidad' : 'Instituto'}
                </label>
                <select
                  value={profileForm.university}
                  onChange={e => { setProfileForm(p => ({ ...p, university: e.target.value })); setProfileSaved(false); }}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF] transition-all"
                >
                  <option value="">Selecciona tu {instType === 'university' ? 'universidad' : 'instituto'}</option>
                  {institutionList.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>

              {/* Carrera */}
              <ProfileField
                label={instType === 'university' ? 'Carrera' : 'Especialidad / Carrera técnica'}
                icon={<BookOpen className="w-4 h-4 text-[#94A3B8]" />}
                value={profileForm.career}
                onChange={v => { setProfileForm(p => ({ ...p, career: v })); setProfileSaved(false); }}
                placeholder={instType === 'university' ? 'Ej: Ingeniería Civil' : 'Ej: Mecatrónica'}
              />

              {/* Ciclo */}
              <div>
                <label className="block text-sm font-semibold text-[#334155] mb-1.5">Ciclo actual</label>
                <select
                  value={profileForm.cycle}
                  onChange={e => { setProfileForm(p => ({ ...p, cycle: e.target.value })); setProfileSaved(false); }}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF] transition-all"
                >
                  <option value="">Selecciona tu ciclo</option>
                  {(instType === 'university'
                    ? ['1er ciclo','2do ciclo','3er ciclo','4to ciclo','5to ciclo','6to ciclo','7mo ciclo','8vo ciclo','9no ciclo','10mo ciclo']
                    : ['1er ciclo','2do ciclo','3er ciclo','4to ciclo','5to ciclo','6to ciclo']
                  ).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {/* Info institutos */}
            {instType === 'institute' && (
              <div className="bg-[#EEF4FF] border border-[#BFDBFE] rounded-xl px-4 py-3 flex gap-2 text-xs text-[#1B4EBF]">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <p>Los programas técnicos tienen entre 4 y 6 ciclos. Selecciona el que corresponde a tu plan de estudios.</p>
              </div>
            )}
          </div>

          {/* Guardar */}
          <div className="flex items-center justify-between gap-4 flex-wrap pb-8">
            {profileSaved ? (
              <div className="flex items-center gap-2 bg-[#DCFCE7] border border-[#16A34A]/20 text-[#16A34A] text-sm font-semibold px-4 py-2.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                ¡Perfil actualizado correctamente!
              </div>
            ) : <div />}

            <button
              onClick={handleProfileSave}
              disabled={profileSaving}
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
    </div>
  );
}

// ─── Sub-componentes ──────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color }: {
  icon: any; label: string; value: string | number; color: string;
}) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4">
      <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center mb-3`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="text-xl font-extrabold text-[#0F172A]">{value}</div>
      <div className="text-xs text-[#64748B] mt-0.5 leading-tight">{label}</div>
    </div>
  );
}

function StudentSessionRow({ session: s, showAll, onRate }: {
  session: LearningSession; showAll?: boolean; onRate?: (session: LearningSession) => void;
}) {
  const statusMap = {
    completed:  { label: 'Completada', icon: CheckCircle2, cls: 'text-[#16A34A] bg-[#DCFCE7]' },
    upcoming:   { label: 'Próxima',    icon: Calendar,     cls: 'text-[#1B4EBF] bg-[#EEF4FF]' },
    cancelled:  { label: 'Cancelada',  icon: XCircle,      cls: 'text-[#DC2626] bg-[#FEE2E2]' },
    in_progress:{ label: 'En curso',   icon: Clock,        cls: 'text-[#F97316] bg-[#FFF4EC]' },
  } as const;
  const st   = statusMap[s.status];
  const Icon = st.icon;
  const canJoin = s.status === 'upcoming' || s.status === 'in_progress';
  const canRate = showAll && s.status === 'completed' && !s.rating && onRate;

  return (
    <div className="flex items-center gap-4 py-4 flex-wrap sm:flex-nowrap">
      <ImageWithFallback src={s.tutorPhoto} alt={s.tutorName} className="w-10 h-10 rounded-xl object-cover flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-[#0F172A]">{s.tutorName} · {s.course}</div>
        <div className="text-xs text-[#64748B]">{s.date} · {s.time} · {s.duration} min</div>
        {s.rating && (
          <div className="flex items-center gap-0.5 mt-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={`w-3 h-3 ${i < (s.rating ?? 0) ? 'fill-[#F97316] text-[#F97316]' : 'text-[#E2E8F0]'}`} />
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 flex-wrap justify-end">
        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${st.cls}`}>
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
        {canRate && (
          <button onClick={() => onRate?.(s)} className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#FFF4EC] text-[#F97316] hover:bg-[#FED7AA]">
            <Star className="w-3.5 h-3.5" /> Calificar
          </button>
        )}
        <div className="text-sm font-bold text-[#0F172A] w-16 text-right flex-shrink-0">
          S/ {s.paid}
        </div>
      </div>
    </div>
  );
}

function ProfileField({ label, icon, value, onChange, placeholder, type = 'text' }: {
  label: string; icon: React.ReactNode; value: string;
  onChange: (v: string) => void; placeholder: string; type?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-[#334155] mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2">{icon}</span>
        <input
          type={type} value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF] transition-all"
        />
      </div>
    </div>
  );
}
