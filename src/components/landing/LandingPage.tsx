import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { Search, Clock, ShieldCheck, Star, Zap, GraduationCap, ArrowRight, Users } from 'lucide-react';
import { tutors, universities, institutes } from '../../data/mockData';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { useAuth } from '../../context/AuthContext';
import { LoginModal } from '../auth/LoginModal';

export function LandingPage() {
  const { user } = useAuth();
  const [loginOpen, setLoginOpen]         = useState(false);
  const [defaultTab, setDefaultTab]       = useState<'login' | 'register'>('register');
  const [defaultUserType, setDefaultUserType] = useState<'student' | 'tutor'>('tutor');

  const openTutorRegister = () => {
    setDefaultTab('register');
    setDefaultUserType('tutor');
    setLoginOpen(true);
  };

  // Tutor logueado → directo a su panel
  if (user?.role === 'tutor') {
    return <Navigate to="/panel" replace />;
  }

  return (
    <>
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#EEF4FF] via-white to-[#FFF4EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid md:grid-cols-2 gap-12 items-center">
          <div>
            {/* Badge */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-[#FFF4EC] text-[#F97316] mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F97316] animate-pulse" />
              Tutores disponibles ahora mismo
            </span>

            {/* Headline */}
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#0F172A] leading-tight mb-4">
              Tu tutor ya pasó{' '}
              <span className="relative inline-block">
                <span className="text-[#1B4EBF]">exactamente</span>
              </span>{' '}
              por donde tú estás ahora
            </h1>

            {/* Sub-headline */}
            <p className="text-lg text-[#475569] mb-3 leading-relaxed">
              En ConectaTEC encuentras tutores de <strong className="text-[#0F172A]">tu misma universidad o instituto</strong> —
              que cursaron las mismas materias, con los mismos profesores, en los mismos ciclos que tú.
            </p>

            {/* Propuesta diferenciadora */}
            <div className="flex flex-col gap-2 mb-7">
              {[
                { icon: '🎯', text: 'Saben exactamente qué toma el profe en el parcial' },
                { icon: '⚡', text: 'Disponibles en menos de 30 minutos' },
                { icon: '🏫', text: 'De tu misma universidad, instituto o ciclo' },
              ].map(({ icon, text }) => (
                <div key={text} className="flex items-center gap-2.5 text-sm text-[#475569]">
                  <span className="text-base">{icon}</span>
                  <span>{text}</span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3">
              {user?.role === 'student' ? (
                <Link
                  to="/buscar"
                  className="inline-flex items-center justify-center gap-2 bg-[#1B4EBF] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#1338A0] transition-colors shadow-lg shadow-[#1B4EBF]/20"
                >
                  <Search className="w-5 h-5" /> Buscar mi tutor ahora
                </Link>
              ) : (
                <>
                  <Link
                    to="/buscar"
                    className="inline-flex items-center justify-center gap-2 bg-[#1B4EBF] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#1338A0] transition-colors shadow-lg shadow-[#1B4EBF]/20"
                  >
                    <Search className="w-5 h-5" /> Buscar mi tutor ahora
                  </Link>
                  <button
                    onClick={openTutorRegister}
                    className="inline-flex items-center justify-center gap-2 bg-white border border-[#E2E8F0] text-[#0F172A] px-6 py-3 rounded-xl font-semibold hover:border-[#F97316] hover:text-[#F97316] transition-colors"
                  >
                    <GraduationCap className="w-5 h-5" /> Quiero ser tutor
                  </button>
                </>
              )}
            </div>

            {/* Bienvenida personalizada si está logueado como estudiante */}
            {user?.role === 'student' && (
              <div className="mt-5 inline-flex items-center gap-2 bg-[#EEF4FF] px-4 py-2 rounded-xl text-sm text-[#1B4EBF] font-medium">
                👋 Hola, <span className="font-bold">{user.name.split(' ')[0]}</span> — ¿qué curso te tiene complicado hoy?
              </div>
            )}

            {/* Trust badges */}
            <div className="mt-7 flex flex-wrap items-center gap-5 text-sm text-[#64748B]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#1B4EBF]" /> Tutores verificados
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#F97316]" /> Respuesta &lt; 30 min
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#1B4EBF]" /> +500 sesiones completadas
              </div>
            </div>
          </div>

          {/* Tutor cards preview */}
          <div className="relative">
            <div className="absolute -top-6 -left-6 w-32 h-32 bg-[#1B4EBF]/10 rounded-full blur-2xl" />
            <div className="absolute -bottom-6 -right-6 w-40 h-40 bg-[#F97316]/10 rounded-full blur-2xl" />
            <div className="relative grid grid-cols-2 gap-4">
              {tutors.slice(0, 4).map(t => (
                <div key={t.id} className="bg-white rounded-2xl shadow-lg p-4 border border-[#E2E8F0]">
                  <ImageWithFallback src={t.photo} alt={t.name} className="w-14 h-14 rounded-xl object-cover mb-3" />
                  <div className="text-sm font-semibold text-[#0F172A]">{t.name}</div>
                  <div className="text-xs text-[#64748B] mb-2">{t.university} · {t.career}</div>
                  <div className="flex items-center gap-1 text-xs">
                    <Star className="w-3.5 h-3.5 fill-[#F97316] text-[#F97316]" />
                    <span className="font-semibold text-[#0F172A]">{t.rating}</span>
                    <span className="text-[#64748B]">({t.reviewCount})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Universities */}
      <section className="py-12 bg-white border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm font-semibold text-[#64748B] uppercase tracking-wider mb-6">
            Tutores activos en universidades e institutos
          </p>
          <div className="flex flex-wrap justify-center gap-3 mb-3">
            {universities.map(u => (
              <span key={u} className="px-4 py-2 bg-[#EEF4FF] border border-[#BFDBFE] rounded-lg text-sm font-semibold text-[#1B4EBF]">
                🎓 {u}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {institutes.map(i => (
              <span key={i} className="px-4 py-2 bg-[#FFF4EC] border border-[#FED7AA] rounded-lg text-sm font-semibold text-[#F97316]">
                🔧 {i}
              </span>
            ))}
          </div>
          <p className="text-center text-xs text-[#94A3B8] mt-4">
            ¿No está tu institución? Regístrate y sé el primero en tu casa de estudios 🚀
          </p>
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] mb-3">¿Cómo funciona?</h2>
            <p className="text-[#64748B] max-w-2xl mx-auto">
              De la duda al "ya entendí" en tres pasos. Sin complicaciones.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Search,
                title: '1. Busca tu tutor',
                desc: 'Filtra por tu institución, curso o ciclo. Encuentra a alguien que tuvo el mismo profe que tú.',
                tag: 'Gratis buscar',
              },
              {
                icon: Zap,
                title: '2. Reserva en segundos',
                desc: 'Elige el bloque de horas que te acomoda en el horario del tutor y confirma al instante.',
                tag: 'Sin esperas',
              },
              {
                icon: GraduationCap,
                title: '3. Aprende y aprueba',
                desc: 'Sesión 1 a 1 por video. Si no quedas conforme, no pagas. Así de simple.',
                tag: 'Garantía de satisfacción',
              },
            ].map(({ icon: Icon, title, desc, tag }) => (
              <div key={title} className="bg-white p-7 rounded-2xl border border-[#E2E8F0] relative overflow-hidden">
                <span className="absolute top-4 right-4 text-[10px] font-bold text-[#F97316] bg-[#FFF4EC] px-2 py-0.5 rounded-full">
                  {tag}
                </span>
                <div className="w-12 h-12 rounded-xl bg-[#EEF4FF] flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-[#1B4EBF]" />
                </div>
                <h3 className="text-lg font-bold text-[#0F172A] mb-2">{title}</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-[#1B4EBF] to-[#1338A0] rounded-3xl p-10 md:p-14 text-center text-white">
            <span className="inline-block text-xs font-semibold bg-white/20 px-3 py-1 rounded-full mb-4">
              🎓 Para universidades e institutos técnicos
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-3">
              ¿Parcial a la vuelta de la esquina?
            </h2>
            <p className="text-white/80 mb-7 max-w-xl mx-auto">
              No estudies solo. Encuentra a alguien que ya lo superó — de tu misma institución,
              con el mismo programa, que conoce los trucos del curso.
            </p>
            <Link
              to="/buscar"
              className="inline-flex items-center gap-2 bg-[#F97316] hover:bg-[#EA6C0A] px-7 py-3 rounded-xl font-semibold transition-colors shadow-lg shadow-black/20"
            >
              Encontrar mi tutor ahora <ArrowRight className="w-5 h-5" />
            </Link>
            <p className="text-white/50 text-xs mt-4">Sin registro previo para buscar · Gratis explorar</p>
          </div>
        </div>
      </section>
    </div>

    <LoginModal
      isOpen={loginOpen}
      onClose={() => setLoginOpen(false)}
      defaultUserType={defaultUserType}
      defaultTab={defaultTab}
    />
    </>
  );
}