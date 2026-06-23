import { useState } from 'react';
import { X, Mail, Lock, User, GraduationCap, ChevronRight, Loader2, AlertCircle, CheckCircle2, BookOpen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInstitutionDomains, institutionConfigs, institutes, universities } from '../../data/mockData';
import logoConectaTec from '../../assets/logoConectaTec.jpeg';

// ─── Tipos ────────────────────────────────────────────────────────────────────
interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultUserType?: 'student' | 'tutor';
  defaultTab?: 'login' | 'register';
}

type Tab = 'login' | 'register';
type InstitutionType = 'university' | 'institute';

// Institutos técnicos separados de universidades
// ─── Componente ───────────────────────────────────────────────────────────────
export function LoginModal({
  isOpen,
  onClose,
  defaultUserType = 'student',
  defaultTab = 'login',
}: LoginModalProps) {
  const { login, register } = useAuth();

  const [tab, setTab]       = useState<Tab>(defaultTab);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');
  const [success, setSuccess] = useState('');

  // Login
  const [loginEmail, setLoginEmail]       = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register — campos base
  const [regName,       setRegName]       = useState('');
  const [regEmail,      setRegEmail]      = useState('');
  const [regPassword,   setRegPassword]   = useState('');
  const [regRole,       setRegRole]       = useState<'student' | 'tutor'>(defaultUserType);

  // Register — institución
  const [instType,      setInstType]      = useState<InstitutionType>('university');
  const [regUniversity, setRegUniversity] = useState('');

  // Register — campos extra para tutor
  const [regCareer,     setRegCareer]     = useState('');
  const [regCycle,      setRegCycle]      = useState('');

  if (!isOpen) return null;

  const resetState = () => { setError(''); setSuccess(''); };

  const handleTab = (t: Tab) => { setTab(t); resetState(); };

  const handleRegisterEmailChange = (value: string) => {
    setRegEmail(value);
    const domain = value.trim().toLowerCase().split('@')[1];
    if (!domain) return;

    const matched = institutionConfigs.find(inst =>
      inst.domains.some(allowed => domain === allowed || domain.endsWith(`.${allowed}`))
    );

    if (matched) {
      setInstType(matched.type);
      setRegUniversity(matched.name);
      setError('');
    }
  };

  // ── Login ──
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    const result = await login(loginEmail, loginPassword);
    setLoading(false);
    if (!result.ok) setError(result.error ?? 'Error al iniciar sesión.');
    else { setSuccess('¡Bienvenido/a de vuelta!'); setTimeout(onClose, 900); }
  };

  // ── Registro ──
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUniversity) { setError('Selecciona tu institución.'); return; }
    if (regRole === 'tutor' && !regCareer) { setError('Ingresa tu carrera o especialidad.'); return; }
    setLoading(true); setError('');
    const result = await register({
      name: regName,
      email: regEmail,
      password: regPassword,
      role: regRole,
      university: regUniversity,
      institutionType: instType,
    });
    setLoading(false);
    if (!result.ok) setError(result.error ?? 'Error al registrarse.');
    else { setSuccess('¡Cuenta creada! Ingresando...'); setTimeout(onClose, 900); }
  };

  const isTutor      = regRole === 'tutor';
  const accentColor  = isTutor ? '#F97316' : '#1B4EBF';
  const accentLight  = isTutor ? '#FFF4EC' : '#EEF4FF';
  const institutionList = instType === 'university' ? universities : institutes;
  const institutionalDomains = regUniversity ? getInstitutionDomains(regUniversity) : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-modal max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="relative px-6 pt-6 pb-0 sticky top-0 bg-white z-10">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0] transition-all"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center overflow-hidden">
              <img src={logoConectaTec} alt="ConectaTEC" className="w-8 h-8 object-contain" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#0F172A]">ConectaTEC</h2>
              <p className="text-xs text-[#64748B]">Tutorías universitarias e institutos</p>
            </div>
          </div>

          <div className="flex border-b border-[#E2E8F0]">
            {(['login', 'register'] as Tab[]).map(t => (
              <button
                key={t}
                onClick={() => handleTab(t)}
                className={`flex-1 py-3 text-sm font-semibold transition-all border-b-2 -mb-px ${
                  tab === t
                    ? 'border-[#1B4EBF] text-[#1B4EBF]'
                    : 'border-transparent text-[#64748B] hover:text-[#334155]'
                }`}
              >
                {t === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5">

          {/* Feedback */}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl mb-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-100 text-green-600 text-sm px-4 py-3 rounded-xl mb-4">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> {success}
            </div>
          )}

          {/* ── LOGIN ── */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 text-xs text-[#64748B] space-y-1">
                <p className="font-semibold text-[#334155] mb-1">🔑 Credenciales demo</p>
                <p><span className="font-medium">Estudiante:</span> estudiante@pucp.edu.pe / 123456</p>
                <p><span className="font-medium">Tutor:</span> carlos@pucp.edu.pe / 123456</p>
              </div>

              <Field label="Correo electrónico" type="email" value={loginEmail} onChange={setLoginEmail}
                placeholder="tu@universidad.edu.pe" icon={<Mail className="w-4 h-4 text-[#94A3B8]" />} required />
              <Field label="Contraseña" type="password" value={loginPassword} onChange={setLoginPassword}
                placeholder="••••••••" icon={<Lock className="w-4 h-4 text-[#94A3B8]" />} required />

              <div className="flex justify-end">
                <button type="button" className="text-xs font-semibold text-[#1B4EBF] hover:text-[#1338A0]">
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              <SubmitBtn loading={loading} label="Ingresar" color="#1B4EBF" />

              <p className="text-center text-xs text-[#64748B]">
                ¿Sin cuenta?{' '}
                <button type="button" onClick={() => handleTab('register')} className="font-semibold text-[#1B4EBF] hover:underline">
                  Regístrate gratis
                </button>
              </p>
            </form>
          )}

          {/* ── REGISTER ── */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">

              {/* Rol */}
              <div>
                <p className="text-sm font-semibold text-[#334155] mb-2">Soy...</p>
                <div className="grid grid-cols-2 gap-2">
                  {(['student', 'tutor'] as const).map(role => (
                    <button key={role} type="button"
                      onClick={() => { setRegRole(role); setError(''); }}
                      className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all ${
                        regRole === role
                          ? role === 'student'
                            ? 'bg-[#EEF4FF] border-[#1B4EBF] text-[#1B4EBF]'
                            : 'bg-[#FFF4EC] border-[#F97316] text-[#F97316]'
                          : 'bg-white border-[#E2E8F0] text-[#64748B] hover:border-[#CBD5E1]'
                      }`}
                    >
                      {role === 'student'
                        ? <><GraduationCap className="w-4 h-4" /> Estudiante</>
                        : <><BookOpen className="w-4 h-4" /> Tutor</>
                      }
                    </button>
                  ))}
                </div>
              </div>

              {/* Datos básicos */}
              <Field label="Nombre completo" type="text" value={regName} onChange={setRegName}
                placeholder="Tu nombre completo" icon={<User className="w-4 h-4 text-[#94A3B8]" />} required />
              <Field label="Correo institucional" type="email" value={regEmail} onChange={handleRegisterEmailChange}
                placeholder="tu@universidad.edu.pe" icon={<Mail className="w-4 h-4 text-[#94A3B8]" />} required />
              <Field label="Contraseña" type="password" value={regPassword} onChange={setRegPassword}
                placeholder="Mínimo 6 caracteres" icon={<Lock className="w-4 h-4 text-[#94A3B8]" />} required />

              {/* Tipo de institución */}
              <div>
                <p className="text-sm font-semibold text-[#334155] mb-2">Tipo de institución</p>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { value: 'university', label: '🎓 Universidad' },
                    { value: 'institute',  label: '🔧 Instituto técnico' },
                  ] as const).map(({ value, label }) => (
                    <button key={value} type="button"
                      onClick={() => { setInstType(value); setRegUniversity(''); setError(''); }}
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

              {/* Institución según tipo */}
              <div>
                <label className="block text-sm font-semibold text-[#334155] mb-1.5">
                  {instType === 'university' ? 'Universidad' : 'Instituto'}
                </label>
                <select
                  value={regUniversity}
                  onChange={e => setRegUniversity(e.target.value)}
                  className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl text-sm bg-white text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF] transition-all"
                >
                  <option value="">Selecciona tu {instType === 'university' ? 'universidad' : 'instituto'}</option>
                  {institutionList.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
                {institutionalDomains.length > 0 && (
                  <p className="mt-1.5 text-xs text-[#64748B]">
                    Usa un correo terminado en {institutionalDomains.map(d => `@${d}`).join(' o ')}.
                  </p>
                )}
              </div>

              {/* Campos extra SOLO para tutores */}
              {isTutor && (
                <>
                  <Field
                    label={instType === 'university' ? 'Carrera universitaria' : 'Especialidad / Carrera técnica'}
                    type="text"
                    value={regCareer}
                    onChange={setRegCareer}
                    placeholder={instType === 'university' ? 'Ej: Ingeniería de Software' : 'Ej: Mecatrónica, Electrónica...'}
                    icon={<BookOpen className="w-4 h-4 text-[#94A3B8]" />}
                    required
                  />

                  <div>
                    <label className="block text-sm font-semibold text-[#334155] mb-1.5">
                      {instType === 'university' ? 'Ciclo actual' : 'Semestre / Ciclo actual'}
                    </label>
                    <select
                      value={regCycle}
                      onChange={e => setRegCycle(e.target.value)}
                      className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl text-sm bg-white text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF] transition-all"
                    >
                      <option value="">Selecciona tu ciclo</option>
                      {instType === 'university'
                        ? ['1er ciclo','2do ciclo','3er ciclo','4to ciclo','5to ciclo','6to ciclo','7mo ciclo','8vo ciclo','9no ciclo','10mo ciclo', 'Egresado'].map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))
                        : ['1er ciclo','2do ciclo','3er ciclo','4to ciclo','5to ciclo','6to ciclo', 'Egresado'].map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))
                      }
                    </select>
                  </div>

                  {/* Info sobre institutos técnicos */}
                  {instType === 'institute' && (
                    <div className="bg-[#EEF4FF] border border-[#BFDBFE] rounded-xl px-4 py-3 text-xs text-[#1B4EBF]">
                      <p className="font-semibold mb-0.5">📌 Institutos técnicos</p>
                      <p className="text-[#475569]">Los programas técnicos tienen entre 4 y 6 ciclos según la carrera. Selecciona el que corresponde a tu plan de estudios.</p>
                    </div>
                  )}
                </>
              )}

              <SubmitBtn
                loading={loading}
                label={regRole === 'student' ? 'Crear cuenta de estudiante' : 'Registrarme como tutor'}
                color={regRole === 'student' ? '#1B4EBF' : '#F97316'}
              />

              <p className="text-center text-xs text-[#64748B]">
                ¿Ya tienes cuenta?{' '}
                <button type="button" onClick={() => handleTab('login')} className="font-semibold text-[#1B4EBF] hover:underline">
                  Iniciar sesión
                </button>
              </p>
            </form>
          )}
        </div>
      </div>

      <style>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.96) translateY(8px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-modal { animation: modal-in 0.2s ease-out both; }
      `}</style>
    </div>
  );
}

// ─── Sub-componentes ──────────────────────────────────────────────────────────
function Field({ label, type, value, onChange, placeholder, icon, required }: {
  label: string; type: string; value: string;
  onChange: (v: string) => void; placeholder: string;
  icon: React.ReactNode; required?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-[#334155] mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2">{icon}</span>
        <input
          type={type} value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder} required={required}
          className="w-full pl-10 pr-4 py-3 border border-[#E2E8F0] rounded-xl text-sm text-[#334155] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF] transition-all"
        />
      </div>
    </div>
  );
}

function SubmitBtn({ loading, label, color }: { loading: boolean; label: string; color: string }) {
  return (
    <button
      type="submit" disabled={loading}
      className="w-full flex items-center justify-center gap-2 text-white font-semibold py-3 rounded-xl transition-opacity disabled:opacity-70"
      style={{ background: color }}
    >
      {loading
        ? <><Loader2 className="w-4 h-4 animate-spin" /> Procesando...</>
        : <>{label} <ChevronRight className="w-4 h-4" /></>
      }
    </button>
  );
}
