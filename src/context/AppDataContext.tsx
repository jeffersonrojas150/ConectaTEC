import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { tutors as initialTutors, Tutor, Review } from '../data/mockData';
import { AuthUser } from './AuthContext';

export type LearningSessionStatus = 'completed' | 'cancelled' | 'upcoming' | 'in_progress';

export interface LearningSession {
  id: string;
  studentId: string;
  studentName: string;
  studentInitials: string;
  tutorId: string;
  tutorName: string;
  tutorPhoto: string;
  course: string;
  date: string;
  time: string;
  duration: number;
  paid: number;
  earnings: number;
  status: LearningSessionStatus;
  rating?: number;
  reviewComment?: string;
  meetUrl: string;
  nativeRoomId: string;
}

interface BookSessionData {
  student: AuthUser;
  tutorId: string;
  course: string;
  date: string;
  time: string;
  duration: number;
  total: number;
}

interface RateSessionData {
  sessionId: string;
  rating: number;
  comment: string;
  studentName: string;
  studentInitials: string;
}

interface AppDataContextValue {
  tutors: Tutor[];
  sessions: LearningSession[];
  bookSession: (data: BookSessionData) => LearningSession | null;
  rateSession: (data: RateSessionData) => void;
  setSessionStatus: (sessionId: string, status: LearningSessionStatus) => void;
  getTutorForUser: (user: AuthUser | null | undefined) => Tutor | null;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);
const TUTORS_STORAGE_KEY = 'conectatec:tutors';
const SESSIONS_STORAGE_KEY = 'conectatec:sessions';

function readStoredValue<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function makeMeetUrl(id: string) {
  return `https://meet.google.com/lookup/conectatec-${id}`;
}

function makeRoomId(id: string) {
  return `ctec-${id}`;
}

const INITIAL_SESSIONS: LearningSession[] = [
  {
    id: 'ss1',
    studentId: 'u1',
    studentName: 'Estudiante Demo',
    studentInitials: 'ED',
    tutorId: '1',
    tutorName: 'Carlos Mendoza',
    tutorPhoto: 'https://i.pravatar.cc/200?img=12',
    course: 'Calculo II',
    date: '2026-07-09',
    time: '18:00',
    duration: 60,
    paid: 35,
    earnings: 35,
    status: 'upcoming',
    meetUrl: makeMeetUrl('ss1'),
    nativeRoomId: makeRoomId('ss1'),
  },
  {
    id: 'ss2',
    studentId: 'u1',
    studentName: 'Estudiante Demo',
    studentInitials: 'ED',
    tutorId: '4',
    tutorName: 'Sofia Rojas',
    tutorPhoto: 'https://i.pravatar.cc/200?img=49',
    course: 'Estadistica',
    date: '2026-07-12',
    time: '16:00',
    duration: 90,
    paid: 57,
    earnings: 57,
    status: 'upcoming',
    meetUrl: makeMeetUrl('ss2'),
    nativeRoomId: makeRoomId('ss2'),
  },
  {
    id: 'ss3',
    studentId: 'u1',
    studentName: 'Estudiante Demo',
    studentInitials: 'ED',
    tutorId: '2',
    tutorName: 'Andrea Silva',
    tutorPhoto: 'https://i.pravatar.cc/200?img=47',
    course: 'Programacion I',
    date: '2026-06-01',
    time: '19:00',
    duration: 60,
    paid: 40,
    earnings: 40,
    status: 'completed',
    rating: 5,
    meetUrl: makeMeetUrl('ss3'),
    nativeRoomId: makeRoomId('ss3'),
  },
  {
    id: 'ss4',
    studentId: 'u1',
    studentName: 'Estudiante Demo',
    studentInitials: 'ED',
    tutorId: '3',
    tutorName: 'Renato Vargas',
    tutorPhoto: 'https://i.pravatar.cc/200?img=33',
    course: 'Fisica I',
    date: '2026-06-04',
    time: '17:00',
    duration: 60,
    paid: 30,
    earnings: 30,
    status: 'completed',
    meetUrl: makeMeetUrl('ss4'),
    nativeRoomId: makeRoomId('ss4'),
  },
  {
    id: 'ss5',
    studentId: 'u1',
    studentName: 'Estudiante Demo',
    studentInitials: 'ED',
    tutorId: '7',
    tutorName: 'Luis Huaman',
    tutorPhoto: 'https://i.pravatar.cc/200?img=57',
    course: 'Electronica Basica',
    date: '2026-06-08',
    time: '15:00',
    duration: 90,
    paid: 45,
    earnings: 45,
    status: 'completed',
    rating: 5,
    meetUrl: makeMeetUrl('ss5'),
    nativeRoomId: makeRoomId('ss5'),
  },
  {
    id: 'ss6',
    studentId: 'u1',
    studentName: 'Estudiante Demo',
    studentInitials: 'ED',
    tutorId: '1',
    tutorName: 'Carlos Mendoza',
    tutorPhoto: 'https://i.pravatar.cc/200?img=12',
    course: 'Calculo I',
    date: '2026-06-10',
    time: '20:00',
    duration: 60,
    paid: 35,
    earnings: 35,
    status: 'cancelled',
    meetUrl: makeMeetUrl('ss6'),
    nativeRoomId: makeRoomId('ss6'),
  },
  {
    id: 'ss7',
    studentId: 'u1',
    studentName: 'Estudiante Demo',
    studentInitials: 'ED',
    tutorId: '1',
    tutorName: 'Carlos Mendoza',
    tutorPhoto: 'https://i.pravatar.cc/200?img=12',
    course: 'Algebra Lineal',
    date: '2026-06-15',
    time: '18:30',
    duration: 60,
    paid: 35,
    earnings: 35,
    status: 'completed',
    meetUrl: makeMeetUrl('ss7'),
    nativeRoomId: makeRoomId('ss7'),
  },
];

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [tutors, setTutors] = useState<Tutor[]>(() => readStoredValue(TUTORS_STORAGE_KEY, initialTutors));
  const [sessions, setSessions] = useState<LearningSession[]>(() => readStoredValue(SESSIONS_STORAGE_KEY, INITIAL_SESSIONS));

  useEffect(() => {
    window.localStorage.setItem(TUTORS_STORAGE_KEY, JSON.stringify(tutors));
  }, [tutors]);

  useEffect(() => {
    window.localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions]);

  const value = useMemo<AppDataContextValue>(() => ({
    tutors,
    sessions,
    bookSession: data => {
      const tutor = tutors.find(t => t.id === data.tutorId);
      if (!tutor) return null;

      const id = `ss${Date.now()}`;
      const session: LearningSession = {
        id,
        studentId: data.student.id,
        studentName: data.student.name,
        studentInitials: data.student.initials,
        tutorId: tutor.id,
        tutorName: tutor.name,
        tutorPhoto: tutor.photo,
        course: data.course,
        date: data.date,
        time: data.time,
        duration: data.duration,
        paid: data.total,
        earnings: data.total,
        status: 'upcoming',
        meetUrl: makeMeetUrl(id),
        nativeRoomId: makeRoomId(id),
      };

      setSessions(prev => [session, ...prev]);
      return session;
    },
    rateSession: data => {
      const target = sessions.find(s => s.id === data.sessionId);
      if (!target || target.status !== 'completed') return;

      setSessions(prev => prev.map(s =>
        s.id === data.sessionId
          ? { ...s, rating: data.rating, reviewComment: data.comment }
          : s
      ));

      setTutors(prev => prev.map(t => {
        if (t.id !== target.tutorId) return t;

        const review: Review = {
          id: `r-${data.sessionId}`,
          studentName: data.studentName,
          studentInitials: data.studentInitials,
          rating: data.rating,
          comment: data.comment || 'Sesion completada y calificada desde ConectaTEC.',
          date: new Date().toISOString().slice(0, 10),
          course: target.course,
        };
        const nextCount = t.reviewCount + 1;
        const nextRating = Number(((t.rating * t.reviewCount + data.rating) / nextCount).toFixed(1));

        return {
          ...t,
          rating: nextRating,
          reviewCount: nextCount,
          reviews: [review, ...t.reviews],
        };
      }));
    },
    setSessionStatus: (sessionId, status) => {
      setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, status } : s));
    },
    getTutorForUser: user => {
      if (!user || user.role !== 'tutor') return null;
      return tutors.find(t => t.name.toLowerCase() === user.name.toLowerCase()) ?? tutors[0] ?? null;
    },
  }), [sessions, tutors]);

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData debe usarse dentro de AppDataProvider');
  return ctx;
}
