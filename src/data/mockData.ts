// ─── Interfaces ───────────────────────────────────────────────────────────────
export interface Review {
  id: string;
  studentName: string;
  studentInitials: string;
  rating: number;
  comment: string;
  date: string;
  course: string;
}

export interface Tutor {
  id: string;
  name: string;
  photo: string;
  university: string;
  institutionType: 'university' | 'institute';
  cycle: string;
  career: string;
  subjects: string[];
  rating: number;
  reviewCount: number;
  hourlyRate: number;
  bio: string;
  verified: boolean;
  completedSessions: number;
  responseTime: string;
  availableNow: boolean;
  reviews: Review[];
  badges: string[];
  specialties: string[];
}

export interface Session {
  id: string;
  studentName: string;
  studentInitials: string;
  course: string;
  date: string;
  time: string;
  duration: number;
  earnings: number;
  status: 'completed' | 'cancelled' | 'upcoming' | 'in_progress';
  rating?: number;
}

// ─── Instituciones ────────────────────────────────────────────────────────────
export const universities = [
  'PUCP', 'UPC', 'UNMSM', 'UPN', 'USIL', 'UTEC', 'UL', 'UCSUR',
];

export const institutes = [
  'TECSUP', 'SENATI', 'CIBERTEC', 'IDAT', 'SISE', 'CERTUS',
];

// Para filtros — combina ambas listas
export type InstitutionType = 'university' | 'institute';

export interface InstitutionConfig {
  name: string;
  type: InstitutionType;
  domains: string[];
}

export const institutionConfigs: InstitutionConfig[] = [
  { name: 'PUCP', type: 'university', domains: ['pucp.edu.pe'] },
  { name: 'UPC', type: 'university', domains: ['upc.edu.pe'] },
  { name: 'UNMSM', type: 'university', domains: ['unmsm.edu.pe'] },
  { name: 'UPN', type: 'university', domains: ['upn.edu.pe'] },
  { name: 'USIL', type: 'university', domains: ['usil.edu.pe'] },
  { name: 'UTEC', type: 'university', domains: ['utec.edu.pe'] },
  { name: 'UL', type: 'university', domains: ['ulima.edu.pe'] },
  { name: 'UCSUR', type: 'university', domains: ['cientifica.edu.pe'] },
  { name: 'TECSUP', type: 'institute', domains: ['tecsup.edu.pe'] },
  { name: 'SENATI', type: 'institute', domains: ['senati.edu.pe'] },
  { name: 'CIBERTEC', type: 'institute', domains: ['cibertec.edu.pe'] },
  { name: 'IDAT', type: 'institute', domains: ['idat.edu.pe'] },
  { name: 'SISE', type: 'institute', domains: ['sise.edu.pe'] },
  { name: 'CERTUS', type: 'institute', domains: ['certus.edu.pe'] },
];

export function getInstitutionDomains(name: string) {
  return institutionConfigs.find(i => i.name === name)?.domains ?? [];
}

export const allInstitutions = [...universities, ...institutes];

export const subjects = [
  // Ciencias base
  'Cálculo I', 'Cálculo II', 'Cálculo III', 'Álgebra Lineal',
  'Física I', 'Física II', 'Química General', 'Estadística',
  // Ingeniería / Software
  'Programación I', 'Programación II', 'Bases de Datos',
  'Redes y Comunicaciones', 'Sistemas Operativos',
  // Técnico / Industrial
  'Electrónica Básica', 'Electrónica Industrial', 'PLC y Automatización',
  'Mecatrónica', 'Mantenimiento Industrial', 'Soldadura',
  'Refrigeración y Aire Acondicionado', 'Electricidad Industrial',
  // Gestión
  'Economía', 'Contabilidad', 'Administración',
  // Otras
  'Termodinámica', 'Resistencia de Materiales',
];

// ─── Reviews base (reutilizadas para no repetir) ───────────────────────────────
const baseReviews: Review[] = [
  { id: 'r1', studentName: 'María Q.',  studentInitials: 'MQ', rating: 5, comment: 'Excelente tutor, muy claro explicando integrales.',            date: '2026-04-20', course: 'Cálculo II'          },
  { id: 'r2', studentName: 'Diego P.',  studentInitials: 'DP', rating: 5, comment: 'Salvó mi parcial. Muy paciente y didáctico.',                  date: '2026-04-15', course: 'Cálculo I'           },
  { id: 'r3', studentName: 'Lucía A.',  studentInitials: 'LA', rating: 4, comment: 'Buen dominio del tema, recomendado.',                          date: '2026-04-02', course: 'Álgebra Lineal'      },
];

const techReviews: Review[] = [
  { id: 'tr1', studentName: 'Kevin M.', studentInitials: 'KM', rating: 5, comment: 'Me explicó los PLCs desde cero, ahora entiendo todo.',         date: '2026-04-18', course: 'PLC y Automatización' },
  { id: 'tr2', studentName: 'Fiorella C.', studentInitials: 'FC', rating: 5, comment: 'Súper claro con los circuitos. Aprobé gracias a él.',        date: '2026-04-10', course: 'Electrónica Básica'  },
  { id: 'tr3', studentName: 'Rodrigo S.', studentInitials: 'RS', rating: 4, comment: 'Conoce mucho del tema, muy buen tutor.',                     date: '2026-03-28', course: 'Mecatrónica'          },
];

const netReviews: Review[] = [
  { id: 'nr1', studentName: 'Valeria T.', studentInitials: 'VT', rating: 5, comment: 'Me ayudó a configurar mi proyecto de redes en tiempo récord.', date: '2026-04-22', course: 'Redes y Comunicaciones' },
  { id: 'nr2', studentName: 'Óscar L.',   studentInitials: 'OL', rating: 5, comment: 'Explica muy bien y con ejemplos reales.',                      date: '2026-04-08', course: 'Sistemas Operativos'    },
  { id: 'nr3', studentName: 'Camila R.',  studentInitials: 'CR', rating: 4, comment: 'Me sacó del apuro con bases de datos. ¡Recomendado!',           date: '2026-03-30', course: 'Bases de Datos'        },
];

// ─── Tutores ──────────────────────────────────────────────────────────────────
export const tutors: Tutor[] = [

  // ── UNIVERSIDADES ──────────────────────────────────────────────────────────

  {
    id: '1',
    name: 'Carlos Mendoza',
    photo: 'https://i.pravatar.cc/200?img=12',
    university: 'PUCP',
    institutionType: 'university',
    cycle: '8vo ciclo',
    career: 'Ingeniería Informática',
    subjects: ['Cálculo I', 'Cálculo II', 'Álgebra Lineal'],
    rating: 4.9,
    reviewCount: 87,
    hourlyRate: 35,
    bio: 'Hola! Soy estudiante de Ingeniería Informática en la PUCP. Me apasiona enseñar matemáticas y ayudo a otros estudiantes a aprobar sus parciales con confianza.',
    verified: true,
    completedSessions: 124,
    responseTime: '~10 min',
    availableNow: true,
    badges: ['Top Tutor', 'Respuesta Rápida', 'Más de 100 sesiones'],
    specialties: ['Derivadas', 'Integrales', 'Matrices', 'Ecuaciones diferenciales'],
    reviews: baseReviews,
  },
  {
    id: '2',
    name: 'Andrea Silva',
    photo: 'https://i.pravatar.cc/200?img=47',
    university: 'UPC',
    institutionType: 'university',
    cycle: '7mo ciclo',
    career: 'Ingeniería de Software',
    subjects: ['Programación I', 'Programación II', 'Estadística'],
    rating: 4.8,
    reviewCount: 64,
    hourlyRate: 40,
    bio: 'Apasionada por enseñar a programar desde cero. Python, Java y JavaScript son mis fuertes. Clases con ejemplos reales y proyectos prácticos.',
    verified: true,
    completedSessions: 92,
    responseTime: '~15 min',
    availableNow: false,
    badges: ['Verificada', 'Respuesta Rápida'],
    specialties: ['Python', 'Java', 'Estructuras de datos', 'Probabilidad'],
    reviews: baseReviews,
  },
  {
    id: '3',
    name: 'Renato Vargas',
    photo: 'https://i.pravatar.cc/200?img=33',
    university: 'UNMSM',
    institutionType: 'university',
    cycle: '9no ciclo',
    career: 'Ingeniería Mecánica',
    subjects: ['Física I', 'Física II', 'Termodinámica', 'Resistencia de Materiales'],
    rating: 4.7,
    reviewCount: 41,
    hourlyRate: 30,
    bio: 'Especialista en física aplicada y termodinámica. Te ayudo a entender los conceptos, no a memorizar. Metodología basada en problemas reales de ingeniería.',
    verified: true,
    completedSessions: 58,
    responseTime: '~20 min',
    availableNow: true,
    badges: ['Verificado'],
    specialties: ['Cinemática', 'Dinámica', 'Termodinámica', 'Fluidos'],
    reviews: baseReviews,
  },
  {
    id: '4',
    name: 'Sofía Rojas',
    photo: 'https://i.pravatar.cc/200?img=49',
    university: 'UTEC',
    institutionType: 'university',
    cycle: '6to ciclo',
    career: 'Ingeniería Industrial',
    subjects: ['Estadística', 'Economía', 'Contabilidad'],
    rating: 4.9,
    reviewCount: 53,
    hourlyRate: 38,
    bio: 'Te ayudo con estadística y finanzas básicas. Explico con ejemplos reales del día a día para que entiendas de verdad, no solo pases el examen.',
    verified: true,
    completedSessions: 71,
    responseTime: '~8 min',
    availableNow: true,
    badges: ['Top Tutor', 'Respuesta Rápida'],
    specialties: ['Inferencia estadística', 'Microeconomía', 'Costos'],
    reviews: baseReviews,
  },
  {
    id: '5',
    name: 'Miguel Ángel Torres',
    photo: 'https://i.pravatar.cc/200?img=15',
    university: 'UPN',
    institutionType: 'university',
    cycle: '8vo ciclo',
    career: 'Ingeniería de Sistemas',
    subjects: ['Bases de Datos', 'Programación I', 'Sistemas Operativos'],
    rating: 4.8,
    reviewCount: 39,
    hourlyRate: 32,
    bio: 'Experto en bases de datos relacionales y sistemas operativos. Llevo 2 años tutoreando y sé exactamente qué evalúan los profes de UPN.',
    verified: true,
    completedSessions: 55,
    responseTime: '~12 min',
    availableNow: false,
    badges: ['Verificado', 'Especialista BD'],
    specialties: ['SQL', 'MySQL', 'Linux', 'Redes básicas'],
    reviews: netReviews,
  },
  {
    id: '6',
    name: 'Valeria Quispe',
    photo: 'https://i.pravatar.cc/200?img=44',
    university: 'USIL',
    institutionType: 'university',
    cycle: '7mo ciclo',
    career: 'Administración de Empresas',
    subjects: ['Administración', 'Contabilidad', 'Economía'],
    rating: 4.7,
    reviewCount: 28,
    hourlyRate: 28,
    bio: 'Estudiante de Administración en USIL. Puedo ayudarte con casos empresariales, análisis financiero básico y preparación para exámenes de gestión.',
    verified: true,
    completedSessions: 34,
    responseTime: '~18 min',
    availableNow: true,
    badges: ['Verificada'],
    specialties: ['Marketing', 'Finanzas básicas', 'FODA', 'Casos de negocio'],
    reviews: baseReviews,
  },

  // ── INSTITUTOS TÉCNICOS ────────────────────────────────────────────────────

  {
    id: '7',
    name: 'Luis Huamán',
    photo: 'https://i.pravatar.cc/200?img=57',
    university: 'TECSUP',
    institutionType: 'institute',
    cycle: '5to ciclo',
    career: 'Mecatrónica',
    subjects: ['PLC y Automatización', 'Electrónica Industrial', 'Mecatrónica'],
    rating: 4.9,
    reviewCount: 46,
    hourlyRate: 30,
    bio: 'Estoy en 5to ciclo de Mecatrónica en TECSUP Lima. Conozco a fondo el programa y los proyectos que piden los profes. Si estás en automatización o PLC, puedo ayudarte paso a paso.',
    verified: true,
    completedSessions: 63,
    responseTime: '~10 min',
    availableNow: true,
    badges: ['Top Tutor', 'Respuesta Rápida', 'TECSUP Verificado'],
    specialties: ['PLCs Siemens', 'Arduino', 'Neumática', 'HMI', 'Automatización industrial'],
    reviews: techReviews,
  },
  {
    id: '8',
    name: 'Brenda Castillo',
    photo: 'https://i.pravatar.cc/200?img=48',
    university: 'TECSUP',
    institutionType: 'institute',
    cycle: '4to ciclo',
    career: 'Electrónica',
    subjects: ['Electrónica Básica', 'Electrónica Industrial', 'Electricidad Industrial'],
    rating: 4.8,
    reviewCount: 31,
    hourlyRate: 28,
    bio: 'Tutora en Electrónica en TECSUP. Sé perfectamente qué toman los profes en los exámenes y cómo explicarlo de forma sencilla. He ayudado a más de 30 compañeros.',
    verified: true,
    completedSessions: 44,
    responseTime: '~15 min',
    availableNow: true,
    badges: ['Verificada', 'TECSUP Verificado'],
    specialties: ['Circuitos AC/DC', 'Amplificadores', 'Sensores', 'Instrumentación'],
    reviews: techReviews,
  },
  {
    id: '9',
    name: 'Jorge Palomino',
    photo: 'https://i.pravatar.cc/200?img=59',
    university: 'SENATI',
    institutionType: 'institute',
    cycle: '6to ciclo',
    career: 'Mecánica de Producción',
    subjects: ['Soldadura', 'Mantenimiento Industrial', 'Resistencia de Materiales'],
    rating: 4.7,
    reviewCount: 22,
    hourlyRate: 25,
    bio: 'Último ciclo en SENATI Mecánica de Producción. Domino soldadura MIG/TIG, mantenimiento preventivo y correctivo. Te explico con ejemplos prácticos del taller.',
    verified: true,
    completedSessions: 29,
    responseTime: '~25 min',
    availableNow: false,
    badges: ['Verificado', 'Experto Taller'],
    specialties: ['Soldadura MIG/TIG', 'Metrología', 'Mantenimiento preventivo', 'CNC básico'],
    reviews: techReviews,
  },
  {
    id: '10',
    name: 'Fabiola Mendez',
    photo: 'https://i.pravatar.cc/200?img=45',
    university: 'CIBERTEC',
    institutionType: 'institute',
    cycle: '4to ciclo',
    career: 'Redes y Comunicaciones',
    subjects: ['Redes y Comunicaciones', 'Sistemas Operativos', 'Bases de Datos'],
    rating: 4.8,
    reviewCount: 35,
    hourlyRate: 30,
    bio: 'Estudiante de Redes en CIBERTEC. Conozco el programa por dentro: Cisco, configuración de routers, switching y el laboratorio virtual. Te preparo para el Packet Tracer sin problemas.',
    verified: true,
    completedSessions: 47,
    responseTime: '~12 min',
    availableNow: true,
    badges: ['Verificada', 'Respuesta Rápida'],
    specialties: ['Cisco IOS', 'Packet Tracer', 'VLAN', 'Routing', 'Windows Server'],
    reviews: netReviews,
  },
  {
    id: '11',
    name: 'Erick Sánchez',
    photo: 'https://i.pravatar.cc/200?img=53',
    university: 'TECSUP',
    institutionType: 'institute',
    cycle: '3er ciclo',
    career: 'Refrigeración y Climatización',
    subjects: ['Refrigeración y Aire Acondicionado', 'Electrónica Básica', 'Física I'],
    rating: 4.6,
    reviewCount: 18,
    hourlyRate: 25,
    bio: 'Llevo 3 ciclos en Refrigeración en TECSUP y ya he aprobado todos los cursos técnicos del área. Puedo ayudarte con los cálculos de carga térmica, los ciclos de refrigeración y los diagramas P-h.',
    verified: false,
    completedSessions: 21,
    responseTime: '~20 min',
    availableNow: true,
    badges: ['Nuevo Tutor'],
    specialties: ['Ciclo de refrigeración', 'Carga térmica', 'Diagramas P-h', 'Split y VRV'],
    reviews: techReviews,
  },
  {
    id: '12',
    name: 'Natalia Flores',
    photo: 'https://i.pravatar.cc/200?img=46',
    university: 'IDAT',
    institutionType: 'institute',
    cycle: '4to ciclo',
    career: 'Desarrollo de Software',
    subjects: ['Programación I', 'Bases de Datos', 'Programación II'],
    rating: 4.7,
    reviewCount: 27,
    hourlyRate: 28,
    bio: 'Tutora de Programación en IDAT. Enseño desde pseudocódigo hasta proyectos completos en Java y Python. Me adapto al ritmo de cada estudiante.',
    verified: true,
    completedSessions: 38,
    responseTime: '~10 min',
    availableNow: false,
    badges: ['Verificada', 'Programación'],
    specialties: ['Java', 'Python', 'HTML/CSS', 'MySQL', 'POO'],
    reviews: netReviews,
  },
];

// ─── Sesiones mock ─────────────────────────────────────────────────────────────
export const sessions: Session[] = [
  { id: 's1', studentName: 'María Q.',   studentInitials: 'MQ', course: 'Cálculo II',              date: '2026-05-09', time: '18:00', duration: 60,  earnings: 35, status: 'upcoming'  },
  { id: 's2', studentName: 'Diego P.',   studentInitials: 'DP', course: 'Cálculo I',               date: '2026-05-08', time: '20:00', duration: 60,  earnings: 35, status: 'upcoming'  },
  { id: 's3', studentName: 'Lucía A.',   studentInitials: 'LA', course: 'Álgebra Lineal',           date: '2026-05-04', time: '19:00', duration: 90,  earnings: 52, status: 'completed', rating: 5 },
  { id: 's4', studentName: 'Bruno T.',   studentInitials: 'BT', course: 'Cálculo II',              date: '2026-05-02', time: '17:00', duration: 60,  earnings: 35, status: 'completed', rating: 4 },
  { id: 's5', studentName: 'Paula M.',   studentInitials: 'PM', course: 'Álgebra Lineal',           date: '2026-04-29', time: '18:30', duration: 60,  earnings: 35, status: 'cancelled' },
  { id: 's6', studentName: 'Kevin M.',   studentInitials: 'KM', course: 'PLC y Automatización',    date: '2026-05-10', time: '15:00', duration: 60,  earnings: 30, status: 'upcoming'  },
  { id: 's7', studentName: 'Fiorella C.',studentInitials: 'FC', course: 'Electrónica Básica',      date: '2026-05-03', time: '16:00', duration: 90,  earnings: 45, status: 'completed', rating: 5 },
  { id: 's8', studentName: 'Rodrigo S.', studentInitials: 'RS', course: 'Mecatrónica',             date: '2026-04-27', time: '18:00', duration: 60,  earnings: 30, status: 'completed', rating: 4 },
];
