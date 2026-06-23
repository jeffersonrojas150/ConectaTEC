import { useState, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Clock, CheckCircle2, CreditCard, CalendarDays, Sparkles, Info, Video } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { useAuth } from '../../context/AuthContext';
import { LearningSession, useAppData } from '../../context/AppDataContext';

// ─── Config ───────────────────────────────────────────────────────────────────
const HOURS = [
  '08:00','09:00','10:00','11:00','12:00',
  '13:00','14:00','15:00','16:00','17:00',
  '18:00','19:00','20:00',
];
const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MAX_BLOCKS = 3;

// ─── Disponibilidad determinística por tutor ──────────────────────────────────
function generateAvailability(tutorId: string): Record<string, Record<string, boolean>> {
  const seed = tutorId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const pseudo = (n: number) => { const x = Math.sin(seed + n) * 10000; return x - Math.floor(x); };
  const av: Record<string, Record<string, boolean>> = {};
  DAYS.forEach((day, di) => {
    av[day] = {};
    HOURS.forEach((hour, hi) => {
      const isWeekend = di >= 5;
      const isLunch = hi === 4;
      const base = isWeekend ? 0.30 : 0.55;
      av[day][hour] = pseudo(di * 100 + hi) < (isLunch ? base * 0.3 : base);
    });
  });
  return av;
}

// ─── Fechas de la semana actual ───────────────────────────────────────────────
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

// ─── Lógica de selección multi-bloque ────────────────────────────────────────
function computeSelection(
  clickedDay: string, clickedIdx: number,
  curDay: string | null, curStart: number | null, curEnd: number | null,
  av: Record<string, Record<string, boolean>>,
): { day: string; start: number; end: number } | null {

  // Distinto día o sin selección previa → nuevo rango de 1
  if (curDay !== clickedDay || curStart === null || curEnd === null) {
    return { day: clickedDay, start: clickedIdx, end: clickedIdx };
  }

  const rangeLen = curEnd - curStart + 1;

  // Click dentro del rango ya seleccionado
  if (clickedIdx >= curStart && clickedIdx <= curEnd) {
    if (rangeLen === 1) return null; // deseleccionar
    if (clickedIdx === curStart) return { day: clickedDay, start: curStart + 1, end: curEnd };
    if (clickedIdx === curEnd)   return { day: clickedDay, start: curStart, end: curEnd - 1 };
    return { day: clickedDay, start: clickedIdx, end: clickedIdx }; // click en el medio → reiniciar
  }

  // Adyacente abajo
  if (clickedIdx === curEnd + 1) {
    if (rangeLen >= MAX_BLOCKS) return { day: clickedDay, start: curStart, end: curEnd };
    if (!av[clickedDay]?.[HOURS[clickedIdx]]) return { day: clickedDay, start: curStart, end: curEnd };
    return { day: clickedDay, start: curStart, end: clickedIdx };
  }

  // Adyacente arriba
  if (clickedIdx === curStart - 1) {
    if (rangeLen >= MAX_BLOCKS) return { day: clickedDay, start: curStart, end: curEnd };
    if (!av[clickedDay]?.[HOURS[clickedIdx]]) return { day: clickedDay, start: curStart, end: curEnd };
    return { day: clickedDay, start: clickedIdx, end: curEnd };
  }

  // No adyacente → reiniciar
  return { day: clickedDay, start: clickedIdx, end: clickedIdx };
}

// ─── Pantalla de éxito ────────────────────────────────────────────────────────
function SuccessScreen({ tutor, day, date, startHour, endHour, blocks, total, session }: {
  tutor: { name: string; photo: string };
  day: string; date: string; startHour: string; endHour: string; blocks: number; total: number;
  session: LearningSession | null;
}) {
  const navigate = useNavigate();
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="relative w-24 h-24 mx-auto mb-6">
        <div className="absolute inset-0 rounded-full bg-[#DCFCE7] animate-ping opacity-40" />
        <div className="relative w-24 h-24 rounded-full bg-[#DCFCE7] flex items-center justify-center">
          <CheckCircle2 className="w-12 h-12 text-[#16A34A]" />
        </div>
      </div>
      <div className="inline-flex items-center gap-1.5 bg-[#FFF4EC] text-[#F97316] text-xs font-semibold px-3 py-1 rounded-full mb-3">
        <Sparkles className="w-3.5 h-3.5" /> Pago procesado exitosamente
      </div>
      <h1 className="text-3xl font-extrabold text-[#0F172A] mb-2">¡Sesión reservada!</h1>
      <p className="text-[#64748B] mb-8">
        Tu sesión con <span className="font-semibold text-[#0F172A]">{tutor.name}</span> está confirmada.
      </p>
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 mb-8 text-left space-y-3">
        <div className="flex items-center gap-3 pb-3 border-b border-[#E2E8F0]">
          <ImageWithFallback src={tutor.photo} alt={tutor.name} className="w-10 h-10 rounded-xl object-cover" />
          <div>
            <div className="text-sm font-bold text-[#0F172A]">{tutor.name}</div>
            <div className="text-xs text-[#16A34A] font-semibold">Confirmado ✓</div>
          </div>
        </div>
        {[
          { label: 'Día',          value: `${day} ${date}` },
          { label: 'Horario',      value: `${startHour} – ${endHour}` },
          { label: 'Duración',     value: `${blocks} hora${blocks > 1 ? 's' : ''}` },
          { label: 'Total pagado', value: `S/ ${total.toFixed(0)}` },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between text-sm">
            <span className="text-[#64748B]">{label}</span>
            <span className="font-semibold text-[#0F172A]">{value}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-3 justify-center">
        <button onClick={() => navigate('/buscar')} className="bg-white border border-[#E2E8F0] text-[#0F172A] px-5 py-2.5 rounded-xl text-sm font-semibold hover:border-[#1B4EBF] transition-colors">
          Buscar más tutores
        </button>
        <Link to="/estudiante" className="bg-white border border-[#E2E8F0] text-[#0F172A] px-5 py-2.5 rounded-xl text-sm font-semibold hover:border-[#1B4EBF] transition-colors">
          Ir a mi espacio
        </Link>
        {session && (
          <Link to={`/sesion/${session.id}`} className="inline-flex items-center gap-2 bg-[#1B4EBF] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#1338A0] transition-colors">
            <Video className="w-4 h-4" /> Entrar a sala
          </Link>
        )}
      </div>
    </div>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────
export function BookingPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { tutors, bookSession } = useAppData();
  const tutor = tutors.find(t => t.id === id);

  const [selDay,   setSelDay]   = useState<string | null>(null);
  const [selStart, setSelStart] = useState<number | null>(null);
  const [selEnd,   setSelEnd]   = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [createdSession, setCreatedSession] = useState<LearningSession | null>(null);

  const availability = useMemo(() => tutor ? generateAvailability(tutor.id) : {}, [tutor]);
  const weekDates    = useMemo(() => getWeekDates(), []);

  if (!tutor) return <div className="max-w-3xl mx-auto px-4 py-20 text-center text-[#64748B]">Tutor no encontrado.</div>;

  // Derivados
  const blocks    = selStart !== null && selEnd !== null ? selEnd - selStart + 1 : 0;
  const total     = tutor.hourlyRate * blocks;
  const canConfirm = selDay !== null && blocks > 0;
  const startHour  = selStart !== null ? HOURS[selStart] : null;
  // Hora de fin = la hora siguiente al último bloque seleccionado
  const endHourIdx = selEnd !== null ? Math.min(selEnd + 1, HOURS.length - 1) : null;
  const endHour    = endHourIdx !== null ? HOURS[endHourIdx] : null;

  const handleClick = (day: string, hi: number) => {
    if (!availability[day]?.[HOURS[hi]]) return;
    const result = computeSelection(day, hi, selDay, selStart, selEnd, availability);
    if (!result) { setSelDay(null); setSelStart(null); setSelEnd(null); }
    else { setSelDay(result.day); setSelStart(result.start); setSelEnd(result.end); }
  };

  const handleConfirm = () => {
    if (!user || !tutor || !canConfirm || !selDay || !startHour) return;

    const session = bookSession({
      student: user,
      tutorId: tutor.id,
      course: tutor.subjects[0] ?? 'Tutoria',
      date: `${selDay} ${weekDates[DAYS.indexOf(selDay)]}`,
      time: startHour,
      duration: blocks * 60,
      total,
    });
    setCreatedSession(session);
    setConfirmed(true);
  };

  if (confirmed && selDay && selStart !== null && selEnd !== null && startHour && endHour) {
    return (
      <SuccessScreen
        tutor={{ name: tutor.name, photo: tutor.photo }}
        day={selDay}
        date={weekDates[DAYS.indexOf(selDay)]}
        startHour={startHour}
        endHour={endHour}
        blocks={blocks}
        total={total}
        session={createdSession}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to={`/tutor/${tutor.id}`} className="inline-flex items-center gap-2 text-sm text-[#64748B] hover:text-[#1B4EBF] mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Volver al perfil
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">

        {/* ── Grilla ── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Instrucción */}
          <div className="bg-[#EEF4FF] border border-[#BFDBFE] rounded-2xl px-5 py-3 flex items-start gap-3">
            <Info className="w-4 h-4 text-[#1B4EBF] mt-0.5 flex-shrink-0" />
            <p className="text-sm text-[#1B4EBF]">
              Selecciona <strong>bloques consecutivos</strong> (máx. 3 horas).
              Toca bloques adyacentes para extender, o el mismo bloque para reducir.
            </p>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
            <h2 className="text-sm font-bold text-[#334155] mb-4 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-[#1B4EBF]" /> Selecciona día y hora
            </h2>

            {/* Leyenda */}
            <div className="flex flex-wrap gap-4 mb-4 text-xs text-[#64748B]">
              {[
                { bg: 'bg-[#DCFCE7] border border-[#16A34A]/30', label: 'Disponible' },
                { bg: 'bg-[#1B4EBF]', label: 'Seleccionado' },
                { bg: 'bg-[#F1F5F9] border border-[#E2E8F0]', label: 'No disponible' },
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
                      <th key={day} className="pb-3 text-center min-w-[48px]">
                        <div className="text-xs font-bold text-[#0F172A]">{day}</div>
                        <div className="text-[10px] text-[#94A3B8]">{weekDates[i]}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {HOURS.map((hour, hi) => (
                    <tr key={hour} className="border-t border-[#F1F5F9]">
                      <td className="py-1 pr-2 text-xs text-[#94A3B8] font-medium">{hour}</td>
                      {DAYS.map(day => {
                        const isAvail   = availability[day]?.[hour] ?? false;
                        const inRange   = selDay === day && selStart !== null && selEnd !== null && hi >= selStart && hi <= selEnd;
                        const isStart   = inRange && hi === selStart;
                        const isEnd     = inRange && hi === selEnd;
                        const isSingle  = inRange && selStart === selEnd;
                        const atMax     = blocks >= MAX_BLOCKS;
                        const isAdjacent = selDay === day && selStart !== null && selEnd !== null &&
                                           (hi === selEnd + 1 || hi === selStart - 1);

                        const roundClass = isSingle   ? 'rounded-lg' :
                                           isStart    ? 'rounded-t-lg rounded-b-none' :
                                           isEnd      ? 'rounded-b-lg rounded-t-none' :
                                           inRange    ? 'rounded-none' : 'rounded-lg';

                        const colorClass = inRange
                          ? 'bg-[#1B4EBF] text-white shadow-sm'
                          : isAvail
                          ? isAdjacent && atMax
                            ? 'bg-[#FEF9C3] text-[#CA8A04] cursor-pointer' // amarillo = límite alcanzado
                            : 'bg-[#DCFCE7] text-[#16A34A] hover:bg-[#16A34A] hover:text-white cursor-pointer'
                          : 'bg-[#F1F5F9] text-[#CBD5E1] cursor-not-allowed';

                        return (
                          <td key={day} className="py-0.5 px-0.5 text-center">
                            <button
                              disabled={!isAvail}
                              onClick={() => handleClick(day, hi)}
                              className={`w-full h-8 text-[10px] font-bold transition-all duration-100 ${roundClass} ${colorClass}`}
                            >
                              {inRange ? '✓' : isAvail ? '·' : ''}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Estado selección */}
            <div className="mt-4">
              {!canConfirm ? (
                <p className="text-xs text-[#94A3B8] text-center">
                  Toca un bloque verde para comenzar
                </p>
              ) : (
                <div className="flex items-center justify-between bg-[#EEF4FF] py-2.5 px-4 rounded-xl">
                  <div className="flex items-center gap-2 text-sm text-[#1B4EBF] font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                    {selDay} {weekDates[DAYS.indexOf(selDay!)]} · {startHour} – {endHour}
                  </div>
                  <span className="text-xs font-bold text-[#1B4EBF] bg-white px-2 py-1 rounded-lg border border-[#BFDBFE]">
                    {blocks}h
                  </span>
                </div>
              )}
              {blocks === MAX_BLOCKS && (
                <p className="text-center text-xs text-[#F97316] font-medium mt-2">
                  Máximo de {MAX_BLOCKS} horas alcanzado
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ── Sidebar ── */}
        <aside className="lg:col-span-1">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sticky top-20">
            <div className="flex items-center gap-3 pb-4 border-b border-[#E2E8F0] mb-4">
              <ImageWithFallback src={tutor.photo} alt={tutor.name} className="w-12 h-12 rounded-xl object-cover" />
              <div>
                <div className="text-sm font-bold text-[#0F172A]">{tutor.name}</div>
                <div className="text-xs text-[#64748B]">{tutor.university}</div>
              </div>
            </div>

            <dl className="space-y-2.5 text-sm mb-5">
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Día</dt>
                <dd className="font-semibold text-[#0F172A] text-right">
                  {selDay ? `${selDay} ${weekDates[DAYS.indexOf(selDay)]}` : <span className="text-[#CBD5E1]">—</span>}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Horario</dt>
                <dd className="font-semibold text-[#0F172A]">
                  {startHour && endHour ? `${startHour} – ${endHour}` : <span className="text-[#CBD5E1]">—</span>}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Duración</dt>
                <dd className="font-semibold text-[#0F172A] flex items-center gap-1">
                  {blocks > 0
                    ? <><Clock className="w-3.5 h-3.5 text-[#94A3B8]" />{blocks} hora{blocks > 1 ? 's' : ''}</>
                    : <span className="text-[#CBD5E1]">—</span>}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Tarifa</dt>
                <dd className="font-semibold text-[#0F172A]">S/ {tutor.hourlyRate}/hr</dd>
              </div>
            </dl>

            <div className="flex justify-between items-baseline pt-4 border-t border-[#E2E8F0] mb-5">
              <span className="text-sm text-[#64748B]">Total</span>
              <div className="text-right">
                <span className="text-2xl font-extrabold text-[#0F172A]">
                  {total > 0 ? `S/ ${total.toFixed(0)}` : <span className="text-[#CBD5E1] text-xl">—</span>}
                </span>
                {blocks > 1 && (
                  <div className="text-xs text-[#94A3B8]">{blocks} × S/ {tutor.hourlyRate}</div>
                )}
              </div>
            </div>

            <button
              onClick={handleConfirm}
              disabled={!canConfirm}
              className="w-full bg-[#F97316] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] text-white font-semibold py-3 rounded-xl hover:bg-[#EA6C0A] disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              {canConfirm ? 'Confirmar y pagar' : 'Selecciona un horario'}
            </button>

            {canConfirm && (
              <p className="text-center text-[10px] text-[#94A3B8] mt-2">
                🔒 Pago seguro simulado · Demo
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
