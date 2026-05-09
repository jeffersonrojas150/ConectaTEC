import { useState, useRef, useEffect } from 'react';
import { X, Send, MessageCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ImageWithFallback } from '../figma/ImageWithFallback';

// ─── Tipos ────────────────────────────────────────────────────────────────────
export interface Message {
  id: string;
  from: 'user' | 'tutor';
  text: string;
  time: string;
}

// ─── Store global compartido ──────────────────────────────────────────────────
// Clave: `{studentId}-{tutorId}` — misma clave tanto desde el alumno como desde el tutor
export const chatStore: Record<string, Message[]> = {};

export function getStoreKey(studentId: string, tutorId: string) {
  return `${studentId}-${tutorId}`;
}

// ─── Respuestas automáticas ───────────────────────────────────────────────────
const STUDENT_AUTO_REPLIES = [
  '¡Hola! Claro, con gusto te ayudo. ¿En qué tema tienes dudas?',
  '¿Cuándo te vendría bien la sesión? Tengo disponibilidad esta semana.',
  'Perfecto, ese tema lo vemos en una sesión de 60 min tranquilamente.',
  '¿Ya revisaste el material del curso? Así avanzamos más rápido en la sesión.',
  'Sin problema, podemos empezar desde lo básico si lo necesitas.',
  '¡Excelente! Puedes reservar la sesión directamente desde mi perfil.',
];

const TUTOR_AUTO_REPLIES = [
  'Hola! Gracias por escribirme, ¿en qué puedo ayudarte?',
  '¡Claro que sí! ¿Qué curso necesitas repasar?',
  'Tengo disponibilidad esta semana, ¿cuándo te viene bien?',
  '¿Ya revisaste los apuntes? Así la sesión es más productiva.',
  'Sin problema, lo vemos juntos en la sesión.',
];

function getNow() {
  return new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Perspectiva desde la que se abre el chat */
  perspective: 'student' | 'tutor';
  /** Info del tutor siempre requerida */
  tutor: {
    id: string;
    name: string;
    photo: string;
    university: string;
    availableNow: boolean;
  };
  /** Info del estudiante (requerida cuando perspective='tutor') */
  student?: {
    id: string;
    name: string;
    initials: string;
  };
}

// ─── Componente ───────────────────────────────────────────────────────────────
export function ChatModal({ isOpen, onClose, perspective, tutor, student }: ChatModalProps) {
  const { user } = useAuth();

  // La clave siempre es studentId-tutorId
  const studentId = perspective === 'student' ? (user?.id ?? 'guest') : (student?.id ?? 'unknown');
  const storeKey  = getStoreKey(studentId, tutor.id);

  const [messages, setMessages] = useState<Message[]>(() => chatStore[storeKey] ?? []);
  const [input, setInput]       = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen) {
      // Recargar mensajes del store al abrir (por si la otra parte escribió)
      setMessages(chatStore[storeKey] ?? []);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, storeKey]);

  useEffect(() => {
    chatStore[storeKey] = messages;
  }, [messages, storeKey]);

  if (!isOpen) return null;

  const sendMessage = () => {
    const text = input.trim();
    if (!text) return;

    const newMsg: Message = {
      id: `m${Date.now()}`,
      from: perspective === 'student' ? 'user' : 'tutor',
      text,
      time: getNow(),
    };

    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setIsTyping(true);

    // Respuesta automática de la otra parte
    const replies = perspective === 'student' ? STUDENT_AUTO_REPLIES : TUTOR_AUTO_REPLIES;
    setTimeout(() => {
      const reply: Message = {
        id: `m${Date.now() + 1}`,
        from: perspective === 'student' ? 'tutor' : 'user',
        text: replies[Math.floor(Math.random() * replies.length)],
        time: getNow(),
      };
      setMessages(prev => [...prev, reply]);
      setIsTyping(false);
    }, 1200 + Math.random() * 800);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  // Header: desde el alumno ve al tutor, desde el tutor ve al estudiante
  const headerName   = perspective === 'student' ? tutor.name : (student?.name ?? 'Estudiante');
  const headerSub    = perspective === 'student'
    ? (tutor.availableNow ? null : tutor.university)
    : 'Estudiante';
  const headerOnline = perspective === 'student' ? tutor.availableNow : false;
  const headerPhoto  = perspective === 'student' ? tutor.photo : null;
  const headerInitials = perspective === 'tutor' ? (student?.initials ?? '??') : null;
  const emptyHint    = perspective === 'student'
    ? `¡Escríbele algo a ${tutor.name.split(' ')[0]}!`
    : `Escríbele a ${student?.name.split(' ')[0] ?? 'este estudiante'}`;

  const quickSuggestions = perspective === 'student'
    ? [
        `Hola ${tutor.name.split(' ')[0]}, ¿tienes disponibilidad esta semana?`,
        '¿Cómo son tus sesiones normalmente?',
        '¿Puedes ayudarme con el curso?',
      ]
    : [
        '¡Hola! ¿En qué puedo ayudarte?',
        '¿Cuándo te viene bien la sesión?',
        'Con gusto te explico ese tema.',
      ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div
        className="relative bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-chat-modal"
        style={{ height: 'min(560px, 90vh)' }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E2E8F0] bg-white flex-shrink-0">
          <div className="relative">
            {headerPhoto ? (
              <ImageWithFallback src={headerPhoto} alt={headerName} className="w-10 h-10 rounded-full object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#1B4EBF] text-white text-xs font-bold flex items-center justify-center">
                {headerInitials}
              </div>
            )}
            {headerOnline && (
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#16A34A] border-2 border-white rounded-full" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold text-[#0F172A]">{headerName}</div>
            <div className="text-xs text-[#64748B]">
              {headerOnline
                ? <span className="text-[#16A34A] font-medium">En línea ahora</span>
                : headerSub
              }
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center text-[#64748B] hover:bg-[#E2E8F0] hover:text-[#0F172A] transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mensajes */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F8FAFC]">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <div className="w-14 h-14 rounded-2xl bg-[#EEF4FF] flex items-center justify-center mb-3">
                <MessageCircle className="w-7 h-7 text-[#1B4EBF]" />
              </div>
              <p className="text-sm font-bold text-[#0F172A] mb-1">{emptyHint}</p>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {perspective === 'student'
                  ? 'Pregunta sobre cursos, disponibilidad o metodología.'
                  : 'Responde las dudas de tu estudiante.'
                }
              </p>
              <div className="mt-4 flex flex-col gap-2 w-full">
                {quickSuggestions.map(s => (
                  <button
                    key={s}
                    onClick={() => setInput(s)}
                    className="text-left text-xs px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-[#334155] hover:border-[#1B4EBF] hover:text-[#1B4EBF] transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map(msg => {
                // Desde alumno: 'user' = derecha (azul), 'tutor' = izquierda (blanco)
                // Desde tutor:  'tutor' = derecha (azul), 'user' = izquierda (blanco)
                const isMine = (perspective === 'student' && msg.from === 'user') ||
                               (perspective === 'tutor'   && msg.from === 'tutor');

                return (
                  <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    {!isMine && (
                      headerPhoto
                        ? <ImageWithFallback src={headerPhoto} alt={headerName} className="w-7 h-7 rounded-full object-cover mr-2 mt-1 flex-shrink-0" />
                        : <div className="w-7 h-7 rounded-full bg-[#1B4EBF] text-white text-[10px] font-bold flex items-center justify-center mr-2 mt-1 flex-shrink-0">{headerInitials}</div>
                    )}
                    <div className={`max-w-[75%] flex flex-col gap-1 ${isMine ? 'items-end' : 'items-start'}`}>
                      <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        isMine
                          ? 'bg-[#1B4EBF] text-white rounded-tr-sm'
                          : 'bg-white border border-[#E2E8F0] text-[#0F172A] rounded-tl-sm shadow-sm'
                      }`}>
                        {msg.text}
                      </div>
                      <span className="text-[10px] text-[#94A3B8] px-1">{msg.time}</span>
                    </div>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex justify-start items-end gap-2">
                  {headerPhoto
                    ? <ImageWithFallback src={headerPhoto} alt={headerName} className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                    : <div className="w-7 h-7 rounded-full bg-[#1B4EBF] text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">{headerInitials}</div>
                  }
                  <div className="bg-white border border-[#E2E8F0] rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                    <div className="flex gap-1 items-center h-4">
                      <span className="w-1.5 h-1.5 bg-[#94A3B8] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-[#94A3B8] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-[#94A3B8] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t border-[#E2E8F0] bg-white flex-shrink-0">
          <div className="flex items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl px-4 py-2 focus-within:border-[#1B4EBF] focus-within:ring-2 focus-within:ring-[#1B4EBF]/10 transition-all">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Mensaje a ${headerName.split(' ')[0]}...`}
              className="flex-1 bg-transparent text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none"
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim()}
              className="w-8 h-8 rounded-xl bg-[#1B4EBF] disabled:bg-[#E2E8F0] flex items-center justify-center transition-all hover:bg-[#1338A0] disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4 text-white" />
            </button>
          </div>
          <p className="text-center text-[10px] text-[#94A3B8] mt-2">
            Los mensajes se guardan durante tu sesión
          </p>
        </div>
      </div>

      <style>{`
        @keyframes chat-modal-in {
          from { opacity: 0; transform: translateY(20px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-chat-modal { animation: chat-modal-in 0.22s ease-out both; }
      `}</style>
    </div>
  );
}