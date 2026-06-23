import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  ArrowLeft, Clock, Copy, ExternalLink, Maximize2, MessageCircle,
  Mic, MicOff, MonitorUp, PhoneOff, Send, Video, VideoOff,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { ImageWithFallback } from '../figma/ImageWithFallback';

export function VideoSessionPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { sessions, tutors, setSessionStatus } = useAppData();

  const session = sessions.find(s => s.id === sessionId);
  const tutor = tutors.find(t => t.id === session?.tutorId);
  const isTutorUser = user?.role === 'tutor' && tutor?.name.toLowerCase() === user.name.toLowerCase();
  const isStudentUser = user?.role === 'student' && session?.studentId === user.id;
  const canAccess = Boolean(session && user && (isTutorUser || isStudentUser));

  useEffect(() => {
    if (session?.status === 'upcoming') {
      setSessionStatus(session.id, 'in_progress');
    }
  }, [session?.id, session?.status, setSessionStatus]);

  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [chatOpen, setChatOpen] = useState(true);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { id: 'm1', author: 'Sistema', text: 'Sala nativa simulada lista para la tutoría.' },
    { id: 'm2', author: tutor?.name ?? 'Tutor', text: 'Hola, revisemos tus dudas paso a paso.' },
  ]);

  const counterpartName = useMemo(() => {
    if (!session) return '';
    return user?.role === 'tutor' ? session.studentName : session.tutorName;
  }, [session, user?.role]);

  if (!session || !canAccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#EEF4FF] text-[#1B4EBF] flex items-center justify-center mx-auto mb-4">
          <VideoOff className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#0F172A] mb-2">Sala no disponible</h1>
        <p className="text-sm text-[#64748B] mb-6">
          No encontramos esta sesión o no tienes acceso con tu cuenta actual.
        </p>
        <Link
          to={user?.role === 'tutor' ? '/panel' : '/estudiante'}
          className="inline-flex items-center gap-2 bg-[#1B4EBF] text-white text-sm font-semibold px-4 py-2 rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" /> Volver al panel
        </Link>
      </div>
    );
  }

  const sendMessage = () => {
    const text = message.trim();
    if (!text) return;
    setMessages(prev => [...prev, { id: `m${Date.now()}`, author: user?.name.split(' ')[0] ?? 'Yo', text }]);
    setMessage('');
  };

  const copyRoomId = async () => {
    await navigator.clipboard?.writeText(session.nativeRoomId);
  };

  return (
    <div className="bg-[#0F172A] min-h-[calc(100vh-4rem)] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="min-w-0">
            <Link to={user?.role === 'tutor' ? '/panel' : '/estudiante'} className="inline-flex items-center gap-2 text-sm text-[#CBD5E1] hover:text-white mb-2">
              <ArrowLeft className="w-4 h-4" /> Volver
            </Link>
            <h1 className="text-xl sm:text-2xl font-extrabold truncate">{session.course}</h1>
            <p className="text-sm text-[#CBD5E1]">
              {session.date} · {session.time} · {session.duration} min · Sala {session.nativeRoomId}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={copyRoomId}
              className="hidden sm:inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 text-sm font-semibold px-3 py-2 rounded-xl"
            >
              <Copy className="w-4 h-4" /> Copiar sala
            </button>
            <a
              href={session.meetUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-[#1B4EBF] hover:bg-[#1338A0] text-sm font-semibold px-3 py-2 rounded-xl"
            >
              <ExternalLink className="w-4 h-4" /> Meet
            </a>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_320px] gap-5">
          <section className="space-y-4 min-w-0">
            <div className="relative min-h-[430px] rounded-2xl overflow-hidden bg-[#111827] border border-white/10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(27,78,191,0.45),_transparent_36%),radial-gradient(circle_at_bottom_right,_rgba(249,115,22,0.32),_transparent_32%)]" />

              <div className="relative h-full min-h-[430px] flex items-center justify-center">
                {cameraOn ? (
                  <div className="text-center">
                    <div className="w-28 h-28 rounded-full bg-[#1B4EBF] text-white text-4xl font-extrabold flex items-center justify-center mx-auto mb-4">
                      {counterpartName.split(' ').map(w => w[0]).slice(0, 2).join('')}
                    </div>
                    <div className="text-lg font-bold">{counterpartName}</div>
                    <div className="text-sm text-[#CBD5E1]">Video nativo simulado</div>
                  </div>
                ) : (
                  <div className="text-center">
                    <VideoOff className="w-14 h-14 mx-auto mb-3 text-[#CBD5E1]" />
                    <div className="text-lg font-bold">Cámara apagada</div>
                  </div>
                )}

                <div className="absolute right-4 bottom-4 w-40 sm:w-52 rounded-2xl border border-white/15 bg-[#1E293B] p-3 shadow-xl">
                  <div className="aspect-video rounded-xl bg-[#0F172A] flex items-center justify-center overflow-hidden mb-2">
                    {user?.role === 'tutor' && tutor ? (
                      <ImageWithFallback src={tutor.photo} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[#F97316] flex items-center justify-center text-sm font-bold">
                        {user?.initials}
                      </div>
                    )}
                  </div>
                  <p className="text-xs font-semibold truncate">{user?.name}</p>
                </div>

                {sharing && (
                  <div className="absolute left-4 top-4 inline-flex items-center gap-2 bg-[#DCFCE7] text-[#16A34A] text-xs font-bold px-3 py-1.5 rounded-full">
                    <MonitorUp className="w-3.5 h-3.5" /> Compartiendo pantalla
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <ControlButton active={micOn} onClick={() => setMicOn(v => !v)} label={micOn ? 'Silenciar' : 'Activar micrófono'}>
                {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </ControlButton>
              <ControlButton active={cameraOn} onClick={() => setCameraOn(v => !v)} label={cameraOn ? 'Apagar cámara' : 'Activar cámara'}>
                {cameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </ControlButton>
              <ControlButton active={sharing} onClick={() => setSharing(v => !v)} label="Compartir">
                <MonitorUp className="w-5 h-5" />
              </ControlButton>
              <ControlButton active={chatOpen} onClick={() => setChatOpen(v => !v)} label="Chat">
                <MessageCircle className="w-5 h-5" />
              </ControlButton>
              <button
                onClick={() => {
                  setSessionStatus(session.id, 'completed');
                  navigate(user?.role === 'tutor' ? '/panel/historial' : '/estudiante/historial');
                }}
                className="inline-flex items-center gap-2 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold px-5 py-3 rounded-xl"
              >
                <PhoneOff className="w-5 h-5" /> Finalizar
              </button>
            </div>
          </section>

          {chatOpen && (
            <aside className="bg-white text-[#0F172A] rounded-2xl overflow-hidden border border-white/10">
              <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold">Chat de la sesión</h2>
                  <p className="text-xs text-[#64748B] flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Demo en tiempo real
                  </p>
                </div>
                <Maximize2 className="w-4 h-4 text-[#94A3B8]" />
              </div>
              <div className="h-80 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]">
                {messages.map(m => (
                  <div key={m.id} className="bg-white border border-[#E2E8F0] rounded-xl px-3 py-2">
                    <div className="text-[10px] font-bold text-[#1B4EBF] mb-0.5">{m.author}</div>
                    <div className="text-sm text-[#334155]">{m.text}</div>
                  </div>
                ))}
              </div>
              <div className="p-3 border-t border-[#E2E8F0] flex gap-2">
                <input
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') sendMessage(); }}
                  placeholder="Escribe un mensaje..."
                  className="flex-1 px-3 py-2 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4EBF]/20"
                />
                <button onClick={sendMessage} className="bg-[#1B4EBF] text-white rounded-xl px-3">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}

function ControlButton({ active, onClick, label, children }: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 font-semibold px-4 py-3 rounded-xl transition-all ${
        active ? 'bg-white text-[#0F172A] hover:bg-[#F1F5F9]' : 'bg-[#334155] text-white hover:bg-[#475569]'
      }`}
      title={label}
      aria-label={label}
    >
      {children}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
