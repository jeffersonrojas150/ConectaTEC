import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Star, ShieldCheck, Clock, CheckCircle2, Award, ArrowLeft, MessageCircle } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { ChatModal } from '../shared/ChatModal';
import { useAuth } from '../../context/AuthContext';
import { LoginModal } from '../auth/LoginModal';
import { useAppData } from '../../context/AppDataContext';

export function TutorProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { tutors } = useAppData();
  const tutor = tutors.find(t => t.id === id);

  const [chatOpen, setChatOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  if (!tutor) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-[#64748B] mb-4">Tutor no encontrado.</p>
        <Link to="/buscar" className="text-[#1B4EBF] font-semibold">Volver a buscar</Link>
      </div>
    );
  }

  const handleMensaje = () => {
    if (!user) {
      setLoginOpen(true);
    } else {
      setChatOpen(true);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/buscar" className="inline-flex items-center gap-2 text-sm text-[#64748B] hover:text-[#1B4EBF] mb-6">
        <ArrowLeft className="w-4 h-4" /> Volver
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* ── Contenido principal ── */}
        <div className="lg:col-span-2 space-y-6">

          {/* Info del tutor */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
            <div className="flex items-start gap-5">
              <ImageWithFallback
                src={tutor.photo}
                alt={tutor.name}
                className="w-24 h-24 rounded-2xl object-cover"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-[#0F172A]">{tutor.name}</h1>
                  {tutor.verified && <ShieldCheck className="w-5 h-5 text-[#1B4EBF]" />}
                </div>
                <p className="text-sm text-[#64748B]">{tutor.career} · {tutor.cycle}</p>
                <p className="text-sm font-semibold text-[#1B4EBF] mt-0.5">{tutor.university}</p>
                <div className="flex items-center gap-4 mt-3 text-sm">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-[#F97316] text-[#F97316]" />
                    <span className="font-semibold">{tutor.rating}</span>
                    <span className="text-[#64748B]">({tutor.reviewCount})</span>
                  </div>
                  <div className="flex items-center gap-1 text-[#64748B]">
                    <CheckCircle2 className="w-4 h-4" /> {tutor.completedSessions} sesiones
                  </div>
                  <div className="flex items-center gap-1 text-[#64748B]">
                    <Clock className="w-4 h-4" /> {tutor.responseTime}
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-5 text-sm text-[#475569] leading-relaxed">{tutor.bio}</p>

            <div className="mt-5 flex flex-wrap gap-2">
              {tutor.badges.map(b => (
                <span key={b} className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full bg-[#FFF4EC] text-[#F97316]">
                  <Award className="w-3 h-3" /> {b}
                </span>
              ))}
            </div>
          </div>

          {/* Cursos */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">Cursos que enseña</h2>
            <div className="flex flex-wrap gap-2">
              {tutor.subjects.map(s => (
                <span key={s} className="px-3 py-1.5 rounded-lg bg-[#EEF4FF] text-[#1B4EBF] text-sm font-medium">{s}</span>
              ))}
            </div>
            <h3 className="text-sm font-semibold text-[#0F172A] mt-6 mb-3">Especialidades</h3>
            <div className="flex flex-wrap gap-2">
              {tutor.specialties.map(s => (
                <span key={s} className="px-3 py-1 rounded-md border border-[#E2E8F0] text-xs text-[#334155]">{s}</span>
              ))}
            </div>
          </div>

          {/* Reseñas */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">Reseñas</h2>
            <div className="space-y-4">
              {tutor.reviews.map(r => (
                <div key={r.id} className="border-b border-[#E2E8F0] pb-4 last:border-0">
                  <div className="flex items-center gap-3 mb-1.5">
                    <div className="w-9 h-9 rounded-full bg-[#1B4EBF] text-white flex items-center justify-center text-xs font-bold">
                      {r.studentInitials}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-[#0F172A]">{r.studentName}</div>
                      <div className="text-xs text-[#64748B]">{r.course} · {r.date}</div>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? 'fill-[#F97316] text-[#F97316]' : 'text-[#E2E8F0]'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#475569]">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Sidebar ── */}
        <aside className="lg:col-span-1">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sticky top-20">
            <div className="text-center mb-4">
              <span className="text-3xl font-extrabold text-[#0F172A]">S/ {tutor.hourlyRate}</span>
              <span className="text-sm text-[#64748B]">/hora</span>
            </div>

            {tutor.availableNow && (
              <div className="text-center text-xs font-semibold text-[#16A34A] bg-[#DCFCE7] py-1.5 rounded-lg mb-4 flex items-center justify-center gap-1.5">
                <span className="w-2 h-2 bg-[#16A34A] rounded-full animate-pulse" />
                Disponible ahora
              </div>
            )}

            <Link
              to={`/reservar/${tutor.id}`}
              className="block w-full text-center bg-[#1B4EBF] text-white font-semibold py-3 rounded-xl hover:bg-[#1338A0] transition-colors mb-3"
            >
              Reservar sesión
            </Link>

            <button
              onClick={handleMensaje}
              className="w-full flex items-center justify-center gap-2 bg-white border border-[#E2E8F0] text-[#0F172A] font-semibold py-3 rounded-xl hover:border-[#1B4EBF] hover:text-[#1B4EBF] transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              Enviar mensaje
            </button>

            <div className="mt-5 pt-4 border-t border-[#E2E8F0] space-y-2 text-sm text-[#64748B]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#1B4EBF]" />
                Responde en {tutor.responseTime}
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#1B4EBF]" />
                {tutor.completedSessions} sesiones completadas
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Chat modal */}
      <ChatModal
        perspective="student"
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        tutor={{
          id: tutor.id,
          name: tutor.name,
          photo: tutor.photo,
          university: tutor.university,
          availableNow: tutor.availableNow,
        }}
      />

      {/* Login modal para guests */}
      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        defaultUserType="student"
      />
    </div>
  );
}
