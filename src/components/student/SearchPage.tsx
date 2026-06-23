import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Search, Star, ShieldCheck, Clock, Filter, LogIn, Lock } from 'lucide-react';
import { universities, institutes, subjects } from '../../data/mockData';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { useAuth } from '../../context/AuthContext';
import { LoginModal } from '../auth/LoginModal';
import { useAppData } from '../../context/AppDataContext';

export function SearchPage() {
  const { user } = useAuth();
  const { tutors } = useAppData();
  const isGuest = !user;

  const [query, setQuery] = useState('');
  const [university, setUniversity] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  const filtered = useMemo(() => {
    return tutors.filter(t => {
      if (query && !t.name.toLowerCase().includes(query.toLowerCase()) && !t.subjects.some(s => s.toLowerCase().includes(query.toLowerCase()))) return false;
      if (university && t.university !== university) return false;
      if (subject && !t.subjects.includes(subject)) return false;
      if (onlyAvailable && !t.availableNow) return false;
      return true;
    });
  }, [query, university, subject, onlyAvailable]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      {/* Banner para guests */}
      {isGuest && (
        <div className="mb-6 flex items-center gap-4 bg-[#EEF4FF] border border-[#BFDBFE] rounded-2xl px-5 py-4">
          <div className="w-10 h-10 rounded-xl bg-[#1B4EBF] flex items-center justify-center flex-shrink-0">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-[#1B4EBF]">Inicia sesión para reservar o contactar tutores</p>
            <p className="text-xs text-[#475569] mt-0.5">Puedes explorar los perfiles, pero necesitas una cuenta para reservar sesiones.</p>
          </div>
          <button
            onClick={() => setLoginOpen(true)}
            className="flex-shrink-0 inline-flex items-center gap-2 bg-[#1B4EBF] text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-[#1338A0] transition-colors"
          >
            <LogIn className="w-4 h-4" /> Ingresar
          </button>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#0F172A] mb-2">Encuentra tu tutor</h1>
        <p className="text-[#64748B]">Filtra por curso, universidad o disponibilidad.</p>
      </div>

      {/* Filtros */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 mb-8 grid md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Buscar por nombre o curso..."
            className="w-full pl-11 pr-4 py-3 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20 focus:border-[#1B4EBF]"
          />
        </div>
        <select
          value={university}
          onChange={e => setUniversity(e.target.value)}
          className="md:col-span-3 px-4 py-3 border border-[#E2E8F0] rounded-xl text-sm bg-white"
        >
          <option value="">Todas las instituciones</option>
          <optgroup label="🎓 Universidades">
            {universities.map(u => <option key={u} value={u}>{u}</option>)}
          </optgroup>
          <optgroup label="🔧 Institutos técnicos">
            {institutes.map(i => <option key={i} value={i}>{i}</option>)}
          </optgroup>
        </select>
        <select
          value={subject}
          onChange={e => setSubject(e.target.value)}
          className="md:col-span-3 px-4 py-3 border border-[#E2E8F0] rounded-xl text-sm bg-white"
        >
          <option value="">Todos los cursos</option>
          {subjects.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <label className="md:col-span-1 flex items-center justify-center gap-2 text-sm text-[#334155] cursor-pointer">
          <input type="checkbox" checked={onlyAvailable} onChange={e => setOnlyAvailable(e.target.checked)} />
          <Filter className="w-4 h-4" />
        </label>
      </div>

      <p className="text-sm text-[#64748B] mb-4">{filtered.length} tutor(es) encontrados</p>

      {/* Grid de tutores */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(t => (
          <div key={t.id} className="bg-white border border-[#E2E8F0] rounded-2xl p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4 mb-4">
              <ImageWithFallback src={t.photo} alt={t.name} className="w-16 h-16 rounded-xl object-cover" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-[#0F172A] truncate">{t.name}</h3>
                  {t.verified && <ShieldCheck className="w-4 h-4 text-[#1B4EBF] flex-shrink-0" />}
                </div>
                <p className="text-xs text-[#64748B]">{t.career} · {t.cycle}</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <p className="text-xs font-semibold text-[#1B4EBF]">{t.university}</p>
                  {t.institutionType === 'institute' && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#FFF4EC] text-[#F97316]">Instituto</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-3 text-sm">
              <Star className="w-4 h-4 fill-[#F97316] text-[#F97316]" />
              <span className="font-semibold">{t.rating}</span>
              <span className="text-[#64748B]">({t.reviewCount} reseñas)</span>
              {t.availableNow && (
                <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] bg-[#DCFCE7] px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 bg-[#16A34A] rounded-full animate-pulse" /> En línea
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 mb-4">
              {t.subjects.slice(0, 3).map(s => (
                <span key={s} className="text-xs px-2 py-1 rounded-md bg-[#EEF4FF] text-[#1B4EBF]">{s}</span>
              ))}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
              <div>
                <span className="text-lg font-extrabold text-[#0F172A]">S/ {t.hourlyRate}</span>
                <span className="text-xs text-[#64748B]">/hora</span>
                <div className="flex items-center gap-1 text-xs text-[#64748B] mt-0.5">
                  <Clock className="w-3 h-3" /> {t.responseTime}
                </div>
              </div>

              {/* Ver perfil — guests pueden ver perfil, pero se les avisa al querer reservar */}
              {isGuest ? (
                <button
                  onClick={() => setLoginOpen(true)}
                  className="inline-flex items-center gap-1.5 bg-[#F1F5F9] text-[#475569] text-sm font-semibold px-4 py-2 rounded-lg hover:bg-[#E2E8F0] transition-colors"
                >
                  <LogIn className="w-4 h-4" /> Ver perfil
                </button>
              ) : (
                <Link
                  to={`/tutor/${t.id}`}
                  className="bg-[#1B4EBF] text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-[#1338A0] transition-colors"
                >
                  Ver perfil
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20 text-[#64748B]">No hay tutores que coincidan con tus filtros.</div>
      )}

      {/* Modal de login para guests */}
      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        defaultUserType="student"
      />
    </div>
  );
}
