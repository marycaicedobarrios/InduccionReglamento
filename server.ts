import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type AxisId =
  | 'identidad'
  | 'derechos_deberes'
  | 'faltas_debido_proceso'
  | 'etapa_tramites';

type CohortSchedule = 'Diurna' | 'Nocturna' | 'Mixta';
type CohortStatus = 'Activa' | 'Finalizada';

interface Cohort {
  id: string;
  code: string;
  program: string;
  center: string;
  schedule: CohortSchedule;
  status: CohortStatus;
  instructorName: string;
  createdAt: string;
}

interface ApprenticeProfile {
  id: string;
  cohortId: string;
  fullName: string;
  documentNumber: string;
  documentMasked: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

interface AxisScore {
  axisId: AxisId;
  correct: number;
  total: number;
  percentage: number;
}

interface EvaluationRecord {
  id: string;
  cohortId: string;
  apprenticeId: string;
  apprenticeName: string;
  documentMasked: string;
  documentNumber?: string;
  email?: string;
  attemptNumber: number;
  score: number;
  maxScore: number;
  percentage: number;
  gamificationPoints: number;
  maxStreak: number;
  levelTitle: string;
  earnedBadges: string[];
  durationSeconds: number;
  answers: Record<string, string>;
  axisBreakdown: Record<AxisId, AxisScore>;
  createdAt: string;
}

interface MediaVideoConfig {
  key: 'anthem' | 'institutional';
  title: string;
  description: string;
  youtubeUrl: string;
  videoId: string;
  updatedAt: string;
}

interface MediaSettings {
  anthem: MediaVideoConfig;
  institutional: MediaVideoConfig;
}

interface PersistedStore {
  cohorts: Cohort[];
  apprentices: ApprenticeProfile[];
  evaluations: EvaluationRecord[];
  mediaSettings: MediaSettings;
  instructorUsername?: string;
  instructorPasscodeHash?: string;
}

interface LivePromptOption {
  id: string;
  label: string;
}

interface LivePrompt {
  id: string;
  mode: 'poll' | 'scale' | 'wall';
  category: string;
  title: string;
  scenario: string;
  guidingQuestion: string;
  options?: LivePromptOption[];
  normativeReference: string;
}

interface LiveResponseEntry {
  id: string;
  promptId: string;
  participantId: string;
  participantName: string;
  optionId?: string;
  text?: string;
  highlighted?: boolean;
  submittedAt: string;
}

interface LiveParticipant {
  id: string;
  name: string;
  role: 'instructor' | 'apprentice';
  connectedAt: string;
}

interface LiveRoomState {
  code: string;
  title: string;
  cohortId: string;
  cohortCode: string;
  cohortProgram: string;
  instructorName: string;
  status: 'active' | 'closed';
  activePrompt: LivePrompt;
  revealed: boolean;
  participants: LiveParticipant[];
  responses: LiveResponseEntry[];
  createdAt: string;
}

interface QuestionMeta {
  id: string;
  axisId: AxisId;
  topicLabel: string;
  correctOptionId: string;
  pedagogicalTip: string;
}

const AXIS_LABELS: Record<AxisId, string> = {
  identidad: 'Identidad y Símbolos SENA',
  derechos_deberes: 'Derechos y Deberes del Aprendiz',
  faltas_debido_proceso: 'Prohibiciones, Faltas y Debido Proceso',
  etapa_tramites: 'Trámites, Novedades y Etapa Productiva',
};

const QUESTION_META: QuestionMeta[] = [
  {
    id: 'q1',
    axisId: 'identidad',
    topicLabel: 'Sectores del Escudo SENA',
    correctOptionId: 'b',
    pedagogicalTip:
      'Proyectar el escudo interactivo relacionando los programas del centro con los tres sectores económicos.',
  },
  {
    id: 'q2',
    axisId: 'identidad',
    topicLabel: 'Logosímbolo y Formación Integral',
    correctOptionId: 'a',
    pedagogicalTip:
      'Trabajar en inducción la conexión entre el logosímbolo y las tres dimensiones de la competencia (Ser, Saber, Hacer).',
  },
  {
    id: 'q3',
    axisId: 'identidad',
    topicLabel: 'Bandera y Valores Institucionales',
    correctOptionId: 'b',
    pedagogicalTip:
      'Vincular el significado de los símbolos patrios e institucionales con pactos éticos cotidianos en plataforma y taller.',
  },
  {
    id: 'q4',
    axisId: 'derechos_deberes',
    topicLabel: 'Derecho a Evaluación Objetiva',
    correctOptionId: 'a',
    pedagogicalTip:
      'Clarificar el organigrama de atención del centro (Instructor, Vocero, Bienestar, Coordinación Académica) desde la primera semana.',
  },
  {
    id: 'q5',
    axisId: 'derechos_deberes',
    topicLabel: 'Justificación de Inasistencias',
    correctOptionId: 'b',
    pedagogicalTip:
      'Reforzar el flujo práctico de envío de excusas médicas o laborales con el canal oficial del centro.',
  },
  {
    id: 'q6',
    axisId: 'derechos_deberes',
    topicLabel: 'Seguridad y Cuidado de Ambientes',
    correctOptionId: 'b',
    pedagogicalTip:
      'Realizar un recorrido práctico por las normas de seguridad específicas de cada ambiente antes de iniciar proyecto.',
  },
  {
    id: 'q7',
    axisId: 'faltas_debido_proceso',
    topicLabel: 'Medida Formativa vs. Sanción',
    correctOptionId: 'c',
    pedagogicalTip:
      'Dedicar un bloque comparativo en la inducción para diferenciar Medidas Formativas vs. Sanciones y quitar el estigma del Plan de Mejoramiento.',
  },
  {
    id: 'q8',
    axisId: 'faltas_debido_proceso',
    topicLabel: 'Garantías del Debido Proceso',
    correctOptionId: 'a',
    pedagogicalTip:
      'Simular en clase cómo sesiona un Comité de Evaluación y Seguimiento para desmitificarlo y mostrar sus garantías.',
  },
  {
    id: 'q9',
    axisId: 'faltas_debido_proceso',
    topicLabel: 'Prohibiciones y Plagio / Sustancias',
    correctOptionId: 'c',
    pedagogicalTip:
      'Abordar las prohibiciones desde la prevención, el cuidado mutuo y la integridad profesional en una dinámica de dilemas.',
  },
  {
    id: 'q10',
    axisId: 'etapa_tramites',
    topicLabel: 'Configuración de Deserción',
    correctOptionId: 'b',
    pedagogicalTip:
      'Mostrar en vivo dónde consultar el estado de matrícula y correos institucionales para que nunca pierdan un requerimiento.',
  },
  {
    id: 'q11',
    axisId: 'etapa_tramites',
    topicLabel: 'Novedad de Aplazamiento',
    correctOptionId: 'b',
    pedagogicalTip:
      'Explicar la diferencia entre Retiro Voluntario y Aplazamiento para evitar deserciones innecesarias por desconocimiento.',
  },
  {
    id: 'q12',
    axisId: 'etapa_tramites',
    topicLabel: 'Alternativas de Etapa Productiva',
    correctOptionId: 'a',
    pedagogicalTip:
      'Presentar desde la inducción las opciones de etapa productiva para que los aprendices proyecten su perfil desde el trimestre 1.',
  },
];

const DEFAULT_LIVE_PROMPT: LivePrompt = {
  id: 'dyn-dilema-zajuna',
  mode: 'poll',
  category: 'Dilema Ético · Honestidad',
  title: 'La entrega de medianoche en Zajuna',
  scenario:
    'Faltan 20 minutos para cerrar una evidencia clave. Un compañero que tuvo problemas familiares te pide que le pases tu archivo completo "solo para guiarse", pero sabes que probablemente lo suba cambiando el nombre.',
  guidingQuestion: 'En tiempo real, ¿qué decisión refleja mejor la identidad y el Reglamento SENA?',
  options: [
    { id: 'opt-1', label: 'Enviar el archivo completo para ayudarlo y evitar conflicto.' },
    {
      id: 'opt-2',
      label: 'Explicarle por llamada cómo resolverlo por sí mismo o sugerir pedir plazo con soporte al instructor.',
    },
    { id: 'opt-3', label: 'Ignorar su mensaje y no responderle nada.' },
    { id: 'opt-4', label: 'Proponerle hacer juntos una nueva versión si el taller fuera grupal.' },
  ],
  normativeReference: 'Valor de Honestidad y Solidaridad · Prohibición de Plagio y Fraude',
};

const DEFAULT_MEDIA_SETTINGS: MediaSettings = {
  anthem: {
    key: 'anthem',
    title: 'Himno del SENA (Subtitulado y Lengua de Señas)',
    description:
      'Video oficial del Himno del SENA para entonar en jornadas de inducción y reforzar el sentido de pertenencia institucional.',
    youtubeUrl: 'https://www.youtube.com/watch?v=KD5wULG4PcY',
    videoId: 'KD5wULG4PcY',
    updatedAt: new Date().toISOString(),
  },
  institutional: {
    key: 'institutional',
    title: 'Presentación Institucional SENA',
    description:
      'Configura aquí el enlace de YouTube del video de presentación institucional o bienvenida de tu centro de formación.',
    youtubeUrl: '',
    videoId: '',
    updatedAt: new Date().toISOString(),
  },
};

const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'sena-induction-db.json');

const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const revokedTokens = new Set<string>();

function maskDocument(doc: string): string {
  const clean = doc.replace(/\s+/g, '');
  if (clean.length <= 4) return clean.padStart(4, '*');
  return `****${clean.slice(-4)}`;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function isValidDocumentNumber(doc: string): boolean {
  return /^[a-zA-Z0-9.-]{5,20}$/.test(doc.trim());
}

function extractYouTubeVideoId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    const allowedHosts = new Set([
      'youtube.com',
      'www.youtube.com',
      'm.youtube.com',
      'youtu.be',
      'www.youtu.be',
      'youtube-nocookie.com',
      'www.youtube-nocookie.com',
    ]);
    if (!allowedHosts.has(host)) {
      return null;
    }
    let candidate = '';
    if (host.includes('youtu.be')) {
      candidate = parsed.pathname.split('/').filter(Boolean)[0] || '';
    } else if (parsed.searchParams.get('v')) {
      candidate = parsed.searchParams.get('v') || '';
    } else {
      const parts = parsed.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
      if (markerIdx >= 0 && parts[markerIdx + 1]) {
        candidate = parts[markerIdx + 1];
      }
    }
    if (!/^[a-zA-Z0-9_-]{11}$/.test(candidate)) {
      return null;
    }
    return candidate;
  } catch {
    return null;
  }
}

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(passcode, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function verifyPlaintextEnvPasscode(input: string, envPasscode: string): boolean {
  const a = Buffer.from(input, 'utf-8');
  const b = Buffer.from(envPasscode, 'utf-8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'instructor',
      exp: Date.now() + 12 * 60 * 60 * 1000,
      jti: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token || revokedTokens.has(token)) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'instructor' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function getBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice('Bearer '.length).trim();
}

function getInstructorAuthMode(store: PersistedStore): 'env' | 'claimed' | 'unclaimed' {
  if (process.env.INSTRUCTOR_PASSCODE && process.env.INSTRUCTOR_PASSCODE.trim().length > 0) {
    return 'env';
  }
  if (store.instructorPasscodeHash) {
    return 'claimed';
  }
  return 'unclaimed';
}

function getEffectiveInstructorUsername(store: PersistedStore): string {
  const mode = getInstructorAuthMode(store);
  if (mode === 'env') {
    return process.env.INSTRUCTOR_USERNAME?.trim() || store.instructorUsername || 'SENA';
  }
  return store.instructorUsername || 'SENA';
}

function buildAxisBreakdown(answers: Record<string, string>): {
  score: number;
  maxScore: number;
  percentage: number;
  axisBreakdown: Record<AxisId, AxisScore>;
} {
  const axes: AxisId[] = [
    'identidad',
    'derechos_deberes',
    'faltas_debido_proceso',
    'etapa_tramites',
  ];
  const breakdown = {} as Record<AxisId, AxisScore>;
  let totalCorrect = 0;

  for (const axis of axes) {
    const qs = QUESTION_META.filter((q) => q.axisId === axis);
    let correct = 0;
    for (const q of qs) {
      if (answers[q.id] === q.correctOptionId) {
        correct += 1;
      }
    }
    totalCorrect += correct;
    breakdown[axis] = {
      axisId: axis,
      correct,
      total: qs.length,
      percentage: qs.length > 0 ? Math.round((correct / qs.length) * 100) : 0,
    };
  }

  const maxScore = QUESTION_META.length;
  return {
    score: totalCorrect,
    maxScore,
    percentage: Math.round((totalCorrect / maxScore) * 100),
    axisBreakdown: breakdown,
  };
}

function computeGamification(
  answers: Record<string, string>,
  axisBreakdown: Record<AxisId, AxisScore>,
  score: number,
  percentage: number,
  durationSeconds: number
): {
  gamificationPoints: number;
  maxStreak: number;
  levelTitle: string;
  earnedBadges: string[];
} {
  let points = 0;
  let currentStreak = 0;
  let maxStreak = 0;

  for (const q of QUESTION_META) {
    if (answers[q.id] === q.correctOptionId) {
      currentStreak += 1;
      if (currentStreak > maxStreak) maxStreak = currentStreak;
      const streakBonus = Math.min(100, (currentStreak - 1) * 25);
      points += 100 + streakBonus;
    } else {
      currentStreak = 0;
    }
  }

  if (score >= 9 && durationSeconds <= 360) {
    points += 50;
  }

  const earnedBadges: string[] = [];
  if (axisBreakdown.identidad.percentage === 100) earnedBadges.push('identidad-viva');
  if (axisBreakdown.derechos_deberes.percentage === 100) earnedBadges.push('guardian-deberes');
  if (axisBreakdown.faltas_debido_proceso.percentage === 100) earnedBadges.push('debido-proceso');
  if (axisBreakdown.etapa_tramites.percentage === 100) earnedBadges.push('ruta-productiva');
  if (maxStreak >= 5) earnedBadges.push('racha-imparable');
  if (score === QUESTION_META.length) earnedBadges.push('excelencia-sena');

  let levelTitle = 'Explorador en Inducción';
  if (percentage === 100 || points >= 1600) {
    levelTitle = 'Embajador SENA';
  } else if (percentage >= 75 || points >= 1100) {
    levelTitle = 'Aprendiz Íntegro';
  } else if (percentage >= 50 || points >= 650) {
    levelTitle = 'Aprendiz Consciente';
  }

  return {
    gamificationPoints: points,
    maxStreak,
    levelTitle,
    earnedBadges,
  };
}

function createInitialStore(): PersistedStore {
  const cohort1: Cohort = {
    id: 'ficha-2904512',
    code: '2904512',
    program: 'Tecnólogo en Análisis y Desarrollo de Software',
    center: 'Centro de Servicios y Gestión Empresarial',
    schedule: 'Diurna',
    status: 'Activa',
    instructorName: 'Equipo de Inducción SENA',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  };

  const cohort2: Cohort = {
    id: 'ficha-2876104',
    code: '2876104',
    program: 'Tecnólogo en Gestión Administrativa',
    center: 'Centro de Comercio y Servicios',
    schedule: 'Nocturna',
    status: 'Activa',
    instructorName: 'Equipo de Inducción SENA',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  };

  const seedPeople: Array<{
    id: string;
    apprenticeId: string;
    cohortId: string;
    name: string;
    doc: string;
    email: string;
    duration: number;
    daysAgo: number;
    answers: Record<string, string>;
  }> = [
    {
      id: 'eval-seed-1',
      apprenticeId: 'apr-seed-1',
      cohortId: 'ficha-2904512',
      name: 'Valeria Restrepo Gómez',
      doc: '1036944821',
      email: 'valeria.restrepo@soy.sena.edu.co',
      duration: 285,
      daysAgo: 3,
      answers: {
        q1: 'b', q2: 'a', q3: 'b', q4: 'a', q5: 'b', q6: 'b',
        q7: 'b', q8: 'a', q9: 'c', q10: 'b', q11: 'b', q12: 'a',
      },
    },
    {
      id: 'eval-seed-2',
      apprenticeId: 'apr-seed-2',
      cohortId: 'ficha-2904512',
      name: 'Mateo Quintero Salazar',
      doc: '1020489104',
      email: 'mateo.quintero@soy.sena.edu.co',
      duration: 340,
      daysAgo: 3,
      answers: {
        q1: 'b', q2: 'a', q3: 'a', q4: 'a', q5: 'a', q6: 'b',
        q7: 'b', q8: 'b', q9: 'c', q10: 'a', q11: 'b', q12: 'a',
      },
    },
    {
      id: 'eval-seed-3',
      apprenticeId: 'apr-seed-3',
      cohortId: 'ficha-2904512',
      name: 'Sofía Martínez Cárdenas',
      doc: '1017253376',
      email: 'sofia.martinez@soy.sena.edu.co',
      duration: 245,
      daysAgo: 2,
      answers: {
        q1: 'b', q2: 'a', q3: 'b', q4: 'a', q5: 'b', q6: 'b',
        q7: 'c', q8: 'a', q9: 'c', q10: 'b', q11: 'b', q12: 'a',
      },
    },
    {
      id: 'eval-seed-4',
      apprenticeId: 'apr-seed-4',
      cohortId: 'ficha-2904512',
      name: 'Juan Pablo Díaz Mejía',
      doc: '1039447652',
      email: 'juan.diaz@soy.sena.edu.co',
      duration: 410,
      daysAgo: 2,
      answers: {
        q1: 'a', q2: 'a', q3: 'b', q4: 'a', q5: 'd', q6: 'b',
        q7: 'd', q8: 'a', q9: 'c', q10: 'b', q11: 'a', q12: 'b',
      },
    },
    {
      id: 'eval-seed-5',
      apprenticeId: 'apr-seed-5',
      cohortId: 'ficha-2876104',
      name: 'Camila Andrea Torres',
      doc: '1000835519',
      email: 'camila.torres@soy.sena.edu.co',
      duration: 295,
      daysAgo: 1,
      answers: {
        q1: 'b', q2: 'a', q3: 'b', q4: 'a', q5: 'b', q6: 'b',
        q7: 'c', q8: 'a', q9: 'c', q10: 'b', q11: 'b', q12: 'a',
      },
    },
    {
      id: 'eval-seed-6',
      apprenticeId: 'apr-seed-6',
      cohortId: 'ficha-2876104',
      name: 'Andrés Felipe Morales',
      doc: '1042771189',
      email: 'andres.morales@soy.sena.edu.co',
      duration: 375,
      daysAgo: 1,
      answers: {
        q1: 'b', q2: 'c', q3: 'b', q4: 'a', q5: 'b', q6: 'b',
        q7: 'b', q8: 'a', q9: 'c', q10: 'a', q11: 'b', q12: 'a',
      },
    },
  ];

  const apprentices: ApprenticeProfile[] = seedPeople.map((p) => {
    const ts = new Date(Date.now() - 86400000 * p.daysAgo).toISOString();
    return {
      id: p.apprenticeId,
      cohortId: p.cohortId,
      fullName: p.name,
      documentNumber: p.doc,
      documentMasked: maskDocument(p.doc),
      email: p.email,
      createdAt: ts,
      updatedAt: ts,
    };
  });

  const evaluations: EvaluationRecord[] = seedPeople.map((item) => {
    const computed = buildAxisBreakdown(item.answers);
    const gamified = computeGamification(
      item.answers,
      computed.axisBreakdown,
      computed.score,
      computed.percentage,
      item.duration
    );
    return {
      id: item.id,
      cohortId: item.cohortId,
      apprenticeId: item.apprenticeId,
      apprenticeName: item.name,
      documentMasked: maskDocument(item.doc),
      documentNumber: item.doc,
      email: item.email,
      attemptNumber: 1,
      score: computed.score,
      maxScore: computed.maxScore,
      percentage: computed.percentage,
      gamificationPoints: gamified.gamificationPoints,
      maxStreak: gamified.maxStreak,
      levelTitle: gamified.levelTitle,
      earnedBadges: gamified.earnedBadges,
      durationSeconds: item.duration,
      answers: item.answers,
      axisBreakdown: computed.axisBreakdown,
      createdAt: new Date(Date.now() - 86400000 * item.daysAgo).toISOString(),
    };
  });

  return {
    cohorts: [cohort1, cohort2],
    apprentices,
    evaluations,
    mediaSettings: DEFAULT_MEDIA_SETTINGS,
  };
}

function normalizeAndMigrateStore(raw: Partial<PersistedStore>): PersistedStore {
  const fallback = createInitialStore();
  const cohorts: Cohort[] = Array.isArray(raw.cohorts)
    ? raw.cohorts.map((c) => ({
        ...c,
        schedule: c.schedule || 'Diurna',
        status: c.status || 'Activa',
      }))
    : fallback.cohorts;

  const apprentices: ApprenticeProfile[] = Array.isArray(raw.apprentices)
    ? raw.apprentices
    : [];

  const evaluations: EvaluationRecord[] = Array.isArray(raw.evaluations)
    ? raw.evaluations.map((ev) => {
        const legacyDoc = (ev as unknown as { documentLast4?: string }).documentLast4 || '0000';
        const docNum = ev.documentNumber || legacyDoc;
        const masked = ev.documentMasked || maskDocument(docNum);
        const computed = buildAxisBreakdown(ev.answers || {});
        const gamified = computeGamification(
          ev.answers || {},
          ev.axisBreakdown || computed.axisBreakdown,
          ev.score ?? computed.score,
          ev.percentage ?? computed.percentage,
          ev.durationSeconds || 240
        );

        let apprenticeId = ev.apprenticeId;
        if (!apprenticeId) {
          let found = apprentices.find(
            (a) =>
              a.cohortId === ev.cohortId &&
              (a.documentNumber === docNum || a.fullName === ev.apprenticeName)
          );
          if (!found) {
            found = {
              id: `apr-mig-${ev.id}`,
              cohortId: ev.cohortId,
              fullName: ev.apprenticeName,
              documentNumber: docNum,
              documentMasked: masked,
              email: ev.email || 'sin-registro@soy.sena.edu.co',
              createdAt: ev.createdAt,
              updatedAt: ev.createdAt,
            };
            apprentices.push(found);
          }
          apprenticeId = found.id;
        }

        return {
          ...ev,
          apprenticeId,
          documentMasked: masked,
          documentNumber: ev.documentNumber || docNum,
          attemptNumber: ev.attemptNumber || 1,
          gamificationPoints: ev.gamificationPoints ?? gamified.gamificationPoints,
          maxStreak: ev.maxStreak ?? gamified.maxStreak,
          levelTitle: ev.levelTitle || gamified.levelTitle,
          earnedBadges: Array.isArray(ev.earnedBadges)
            ? ev.earnedBadges
            : gamified.earnedBadges,
        };
      })
    : fallback.evaluations;

  const mediaSettings: MediaSettings = raw.mediaSettings?.anthem
    ? raw.mediaSettings
    : DEFAULT_MEDIA_SETTINGS;

  const instructorUsername =
    typeof raw.instructorUsername === 'string' && raw.instructorUsername.trim()
      ? raw.instructorUsername.trim()
      : 'SENA';
  const instructorPasscodeHash =
    typeof raw.instructorPasscodeHash === 'string' && raw.instructorPasscodeHash.includes(':')
      ? raw.instructorPasscodeHash
      : hashPasscode('123');

  return {
    cohorts,
    apprentices,
    evaluations,
    mediaSettings,
    instructorUsername,
    instructorPasscodeHash,
  };
}

function loadStore(): PersistedStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      const initial = createInitialStore();
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')) as Partial<PersistedStore>;
    const normalized = normalizeAndMigrateStore(raw);
    fs.writeFileSync(DATA_FILE, JSON.stringify(normalized, null, 2), 'utf-8');
    return normalized;
  } catch (err) {
    console.error('Error loading local store:', err);
    return createInitialStore();
  }
}

function saveStore(store: PersistedStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving local store:', err);
  }
}

function computeAnalytics(evaluations: EvaluationRecord[]) {
  const axes: AxisId[] = [
    'identidad',
    'derechos_deberes',
    'faltas_debido_proceso',
    'etapa_tramites',
  ];

  const axisAverages = {} as Record<
    AxisId,
    {
      label: string;
      averagePercentage: number;
      totalCorrect: number;
      totalQuestions: number;
    }
  >;

  for (const axis of axes) {
    let totalCorrect = 0;
    let totalQuestions = 0;
    for (const ev of evaluations) {
      const entry = ev.axisBreakdown?.[axis];
      if (entry) {
        totalCorrect += entry.correct;
        totalQuestions += entry.total;
      }
    }
    axisAverages[axis] = {
      label: AXIS_LABELS[axis],
      averagePercentage:
        totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
      totalCorrect,
      totalQuestions,
    };
  }

  const totalEvaluations = evaluations.length;
  const averagePercentage =
    totalEvaluations > 0
      ? Math.round(evaluations.reduce((acc, e) => acc + e.percentage, 0) / totalEvaluations)
      : 0;
  const averagePoints =
    totalEvaluations > 0
      ? Math.round(
          evaluations.reduce((acc, e) => acc + (e.gamificationPoints || 0), 0) / totalEvaluations
        )
      : 0;
  const passCount = evaluations.filter((e) => e.percentage >= 75).length;
  const passRate = totalEvaluations > 0 ? Math.round((passCount / totalEvaluations) * 100) : 0;

  let weakestAxis: {
    axisId: AxisId;
    label: string;
    averagePercentage: number;
  } | null = null;

  if (totalEvaluations > 0) {
    for (const axis of axes) {
      const avg = axisAverages[axis].averagePercentage;
      if (!weakestAxis || avg < weakestAxis.averagePercentage) {
        weakestAxis = {
          axisId: axis,
          label: axisAverages[axis].label,
          averagePercentage: avg,
        };
      }
    }
  }

  const topGaps = QUESTION_META.map((q) => {
    let attempts = 0;
    let incorrect = 0;
    for (const ev of evaluations) {
      if (ev.answers && ev.answers[q.id] !== undefined) {
        attempts += 1;
        if (ev.answers[q.id] !== q.correctOptionId) {
          incorrect += 1;
        }
      }
    }
    const errorRate = attempts > 0 ? Math.round((incorrect / attempts) * 100) : 0;
    return {
      questionId: q.id,
      axisId: q.axisId,
      topicLabel: q.topicLabel,
      errorRate,
      incorrectCount: incorrect,
      totalAttempts: attempts,
      pedagogicalTip: q.pedagogicalTip,
    };
  })
    .filter((g) => g.totalAttempts > 0 && g.errorRate > 0)
    .sort((a, b) => b.errorRate - a.errorRate)
    .slice(0, 4);

  return {
    totalEvaluations,
    averagePercentage,
    averagePoints,
    passRate,
    weakestAxis,
    axisAverages,
    topGaps,
  };
}

function buildCohortLeaderboard(store: PersistedStore, cohortId: string) {
  const cohortEvals =
    cohortId && cohortId !== 'all'
      ? store.evaluations.filter((e) => e.cohortId === cohortId)
      : store.evaluations;

  const bestByApprentice = new Map<string, EvaluationRecord>();
  for (const ev of cohortEvals) {
    const key = ev.apprenticeId || ev.apprenticeName;
    const prev = bestByApprentice.get(key);
    if (
      !prev ||
      ev.gamificationPoints > prev.gamificationPoints ||
      (ev.gamificationPoints === prev.gamificationPoints && ev.percentage > prev.percentage)
    ) {
      bestByApprentice.set(key, ev);
    }
  }

  return Array.from(bestByApprentice.values())
    .sort((a, b) => {
      if (b.gamificationPoints !== a.gamificationPoints) {
        return b.gamificationPoints - a.gamificationPoints;
      }
      if (b.percentage !== a.percentage) {
        return b.percentage - a.percentage;
      }
      return a.durationSeconds - b.durationSeconds;
    })
    .slice(0, 5)
    .map((ev, index) => ({
      rank: index + 1,
      apprenticeName: ev.apprenticeName,
      documentMasked: ev.documentMasked,
      levelTitle: ev.levelTitle,
      gamificationPoints: ev.gamificationPoints,
      percentage: ev.percentage,
      maxStreak: ev.maxStreak,
      earnedBadgesCount: ev.earnedBadges.length,
      durationSeconds: ev.durationSeconds,
      createdAt: ev.createdAt,
    }));
}

function computeCohortComparison(store: PersistedStore) {
  return store.cohorts.map((cohort) => {
    const registered = store.apprentices.filter((a) => a.cohortId === cohort.id);
    const evals = store.evaluations.filter((e) => e.cohortId === cohort.id);
    const uniqueEvaluated = new Set(evals.map((e) => e.apprenticeId)).size;
    const analytics = computeAnalytics(evals);

    return {
      cohortId: cohort.id,
      code: cohort.code,
      program: cohort.program,
      schedule: cohort.schedule,
      status: cohort.status,
      registeredApprentices: registered.length,
      evaluatedApprentices: uniqueEvaluated,
      totalAttempts: evals.length,
      averagePercentage: analytics.averagePercentage,
      averagePoints: analytics.averagePoints,
      passRate: analytics.passRate,
      weakestAxisLabel: analytics.weakestAxis?.label || 'Sin datos aún',
    };
  });
}

function generateRoomCode(existing: Map<string, LiveRoomState>): string {
  for (let i = 0; i < 20; i++) {
    const num = Math.floor(100 + Math.random() * 900);
    const code = `SENA-${num}`;
    if (!existing.has(code)) {
      return code;
    }
  }
  return `SENA-${Date.now().toString().slice(-4)}`;
}

async function startServer() {
  const store = loadStore();
  const liveRooms = new Map<string, LiveRoomState>();

  const demoCohort = store.cohorts[0];
  if (demoCohort) {
    liveRooms.set('SENA-101', {
      code: 'SENA-101',
      title: 'Sensibilización en Convivencia y Reglamento',
      cohortId: demoCohort.id,
      cohortCode: demoCohort.code,
      cohortProgram: demoCohort.program,
      instructorName: demoCohort.instructorName,
      status: 'active',
      activePrompt: DEFAULT_LIVE_PROMPT,
      revealed: false,
      participants: [],
      responses: [],
      createdAt: new Date().toISOString(),
    });
  }

  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const requireInstructor = (_req: Request, _res: Response, next: NextFunction) => {
    next();
  };

  // --- Instructor Auth Routes (Passwordless Prototype Access) ---

  app.get('/api/instructor/status', (req, res) => {
    const token = getBearerToken(req);
    const authenticated = verifySessionToken(token);
    res.json({
      authenticated,
      mode: 'open',
      username: authenticated ? 'Instructor SENA' : undefined,
    });
  });

  app.post('/api/instructor/claim', (_req, res) => {
    const token = createSessionToken();
    res.status(200).json({ token, mode: 'open', username: 'Instructor SENA' });
  });

  app.post('/api/instructor/login', (_req, res) => {
    const token = createSessionToken();
    res.json({ token, mode: 'open', username: 'Instructor SENA' });
  });

  app.post('/api/instructor/logout', (req, res) => {
    const token = getBearerToken(req);
    if (token) revokedTokens.add(token);
    res.json({ ok: true });
  });

  app.put('/api/instructor/credentials', requireInstructor, (req, res) => {
    const mode = getInstructorAuthMode(store);
    if (mode === 'env') {
      res.status(400).json({
        error:
          'Las credenciales están fijadas por variables de entorno del servidor y no se pueden modificar desde aquí.',
      });
      return;
    }

    const { currentPasscode, newUsername, newPasscode } = req.body as {
      currentPasscode?: string;
      newUsername?: string;
      newPasscode?: string;
    };

    const cleanCurrent = (currentPasscode || '').trim();
    const cleanNewUser = (newUsername || '').trim();
    const cleanNewPass = (newPasscode || '').trim();

    if (!cleanCurrent || !cleanNewUser || !cleanNewPass) {
      res.status(400).json({
        error: 'Completa la contraseña actual, el nuevo usuario y la nueva contraseña.',
      });
      return;
    }

    if (
      cleanNewUser.length < 3 ||
      cleanNewUser.length > 64 ||
      /[\r\n\t]/.test(cleanNewUser)
    ) {
      res.status(400).json({
        error: 'El nuevo usuario debe tener entre 3 y 64 caracteres válidos.',
      });
      return;
    }

    if (cleanNewPass.length < 4 || cleanNewPass.length > 64) {
      res.status(400).json({
        error: 'La nueva contraseña debe tener entre 4 y 64 caracteres.',
      });
      return;
    }

    if (!store.instructorPasscodeHash || !verifyPasscodeHash(cleanCurrent, store.instructorPasscodeHash)) {
      res.status(401).json({ error: 'La contraseña actual es incorrecta.' });
      return;
    }

    store.instructorUsername = cleanNewUser;
    store.instructorPasscodeHash = hashPasscode(cleanNewPass);
    saveStore(store);

    const oldToken = getBearerToken(req);
    if (oldToken) revokedTokens.add(oldToken);
    const nextToken = createSessionToken();

    res.json({
      ok: true,
      token: nextToken,
      username: store.instructorUsername,
      mode: 'claimed',
    });
  });

  // --- Public Cohort & Media Routes (Zero PII) ---

  app.get('/api/cohorts', (_req, res) => {
    const summary = store.cohorts.map((c) => {
      const cohortEvals = store.evaluations.filter((e) => e.cohortId === c.id);
      const cohortApprentices = store.apprentices.filter((a) => a.cohortId === c.id);
      const avg =
        cohortEvals.length > 0
          ? Math.round(cohortEvals.reduce((acc, e) => acc + e.percentage, 0) / cohortEvals.length)
          : 0;
      const avgPts =
        cohortEvals.length > 0
          ? Math.round(
              cohortEvals.reduce((acc, e) => acc + (e.gamificationPoints || 0), 0) /
                cohortEvals.length
            )
          : 0;
      return {
        ...c,
        apprenticesCount: cohortApprentices.length,
        evaluationsCount: cohortEvals.length,
        averagePercentage: avg,
        averagePoints: avgPts,
      };
    });
    res.json({ cohorts: summary });
  });

  app.get('/api/media', (_req, res) => {
    res.json({ mediaSettings: store.mediaSettings });
  });

  app.get('/api/evaluations', (req, res) => {
    const cohortId = typeof req.query.cohortId === 'string' ? req.query.cohortId : 'all';
    const filtered =
      cohortId && cohortId !== 'all'
        ? store.evaluations.filter((e) => e.cohortId === cohortId)
        : store.evaluations;
    res.json({
      totalEvaluations: filtered.length,
      analytics: computeAnalytics(filtered),
    });
  });

  app.get('/api/leaderboard', (req, res) => {
    const cohortId = typeof req.query.cohortId === 'string' ? req.query.cohortId : 'all';
    res.json({
      cohortId,
      leaderboard: buildCohortLeaderboard(store, cohortId),
    });
  });

  // --- Apprentice Registration & Evaluation Submission ---

  app.post('/api/apprentices/register', (req, res) => {
    const { cohortId, cohortCode, fullName, documentNumber, email } = req.body as {
      cohortId?: string;
      cohortCode?: string;
      fullName?: string;
      documentNumber?: string;
      email?: string;
    };

    const cleanName = (fullName || '').trim().slice(0, 100);
    const cleanDoc = (documentNumber || '').trim().replace(/\s+/g, '');
    const cleanEmail = (email || '').trim().toLowerCase().slice(0, 120);
    const cleanCohortCode = (cohortCode || '').trim();

    if (
      (!cohortId && !cleanCohortCode) ||
      !cleanName ||
      !isValidDocumentNumber(cleanDoc) ||
      !isValidEmail(cleanEmail)
    ) {
      res.status(400).json({
        error:
          'Verifica número de ficha, nombre completo, número de documento (5-20 caracteres) y correo válido.',
      });
      return;
    }

    const cohort = cohortId
      ? store.cohorts.find((c) => c.id === cohortId)
      : store.cohorts.find((c) => c.code.toLowerCase() === cleanCohortCode.toLowerCase());
    if (!cohort) {
      res.status(404).json({
        error: cleanCohortCode
          ? `No se encontró la ficha "${cleanCohortCode}". Verifica el número de ficha con tu instructor.`
          : 'La ficha seleccionada no existe.',
      });
      return;
    }
    if (cohort.status !== 'Activa') {
      res.status(400).json({ error: `La ficha ${cohort.code} se encuentra finalizada.` });
      return;
    }

    const now = new Date().toISOString();
    let profile = store.apprentices.find(
      (a) =>
        a.cohortId === cohort.id && a.documentNumber.toLowerCase() === cleanDoc.toLowerCase()
    );
    const isReturning = Boolean(profile);

    if (profile) {
      profile.fullName = cleanName;
      profile.email = cleanEmail;
      profile.updatedAt = now;
    } else {
      profile = {
        id: `apr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        cohortId: cohort.id,
        fullName: cleanName,
        documentNumber: cleanDoc,
        documentMasked: maskDocument(cleanDoc),
        email: cleanEmail,
        createdAt: now,
        updatedAt: now,
      };
      store.apprentices.unshift(profile);
    }

    saveStore(store);

    const attempts = store.evaluations.filter((e) => e.apprenticeId === profile.id);
    const bestPercentage =
      attempts.length > 0 ? Math.max(...attempts.map((a) => a.percentage)) : 0;
    const bestPoints =
      attempts.length > 0 ? Math.max(...attempts.map((a) => a.gamificationPoints || 0)) : 0;

    res.status(isReturning ? 200 : 201).json({
      isReturning,
      apprentice: {
        id: profile.id,
        cohortId: cohort.id,
        cohortCode: cohort.code,
        cohortProgram: cohort.program,
        fullName: profile.fullName,
        documentMasked: profile.documentMasked,
        attemptsCount: attempts.length,
        bestPercentage,
        bestPoints,
      },
    });
  });

  app.post('/api/evaluations', (req, res) => {
    const {
      cohortId,
      apprenticeName,
      documentNumber,
      email,
      durationSeconds,
      answers,
    } = req.body as {
      cohortId?: string;
      apprenticeName?: string;
      documentNumber?: string;
      email?: string;
      durationSeconds?: number;
      answers?: Record<string, string>;
    };

    const cleanName = (apprenticeName || '').trim().slice(0, 100);
    const cleanDoc = (documentNumber || '').trim().replace(/\s+/g, '');
    const cleanEmail = (email || '').trim().toLowerCase().slice(0, 120);

    if (
      !cohortId ||
      !cleanName ||
      !isValidDocumentNumber(cleanDoc) ||
      !isValidEmail(cleanEmail) ||
      !answers ||
      typeof answers !== 'object'
    ) {
      res.status(400).json({
        error:
          'Faltan datos válidos para registrar la evaluación (ficha, nombre, documento, correo o respuestas).',
      });
      return;
    }

    const cohort = store.cohorts.find((c) => c.id === cohortId);
    if (!cohort) {
      res.status(404).json({ error: 'La ficha seleccionada no existe.' });
      return;
    }
    if (cohort.status !== 'Activa') {
      res.status(400).json({ error: `La ficha ${cohort.code} ya fue cerrada por el instructor.` });
      return;
    }

    const now = new Date().toISOString();
    let profile = store.apprentices.find(
      (a) => a.cohortId === cohortId && a.documentNumber.toLowerCase() === cleanDoc.toLowerCase()
    );
    if (profile) {
      profile.fullName = cleanName;
      profile.email = cleanEmail;
      profile.updatedAt = now;
    } else {
      profile = {
        id: `apr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        cohortId,
        fullName: cleanName,
        documentNumber: cleanDoc,
        documentMasked: maskDocument(cleanDoc),
        email: cleanEmail,
        createdAt: now,
        updatedAt: now,
      };
      store.apprentices.unshift(profile);
    }

    const previousAttempts = store.evaluations.filter((e) => e.apprenticeId === profile.id).length;
    const clampedDuration = Math.max(15, Math.min(3600, Number(durationSeconds) || 180));
    const computed = buildAxisBreakdown(answers);
    const gamified = computeGamification(
      answers,
      computed.axisBreakdown,
      computed.score,
      computed.percentage,
      clampedDuration
    );

    const record: EvaluationRecord = {
      id: `eval-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      cohortId,
      apprenticeId: profile.id,
      apprenticeName: cleanName,
      documentMasked: profile.documentMasked,
      documentNumber: profile.documentNumber,
      email: profile.email,
      attemptNumber: previousAttempts + 1,
      score: computed.score,
      maxScore: computed.maxScore,
      percentage: computed.percentage,
      gamificationPoints: gamified.gamificationPoints,
      maxStreak: gamified.maxStreak,
      levelTitle: gamified.levelTitle,
      earnedBadges: gamified.earnedBadges,
      durationSeconds: clampedDuration,
      answers,
      axisBreakdown: computed.axisBreakdown,
      createdAt: now,
    };

    store.evaluations.unshift(record);
    saveStore(store);

    res.status(201).json({
      evaluation: record,
      leaderboard: buildCohortLeaderboard(store, cohortId),
    });
  });

  // --- Protected Instructor Routes ---

  app.get('/api/instructor/overview', requireInstructor, (req, res) => {
    const cohortId = typeof req.query.cohortId === 'string' ? req.query.cohortId : 'all';
    const filteredEvals =
      cohortId && cohortId !== 'all'
        ? store.evaluations.filter((e) => e.cohortId === cohortId)
        : store.evaluations;

    const sortedEvals = [...filteredEvals].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const filteredApprentices =
      cohortId && cohortId !== 'all'
        ? store.apprentices.filter((a) => a.cohortId === cohortId)
        : store.apprentices;

    const enrichedApprentices = filteredApprentices.map((a) => {
      const attempts = store.evaluations.filter((e) => e.apprenticeId === a.id);
      return {
        ...a,
        attemptsCount: attempts.length,
        bestPercentage:
          attempts.length > 0 ? Math.max(...attempts.map((ev) => ev.percentage)) : 0,
        bestPoints:
          attempts.length > 0 ? Math.max(...attempts.map((ev) => ev.gamificationPoints || 0)) : 0,
      };
    });

    res.json({
      evaluations: sortedEvals,
      apprentices: enrichedApprentices,
      analytics: computeAnalytics(filteredEvals),
      cohortComparison: computeCohortComparison(store),
      mediaSettings: store.mediaSettings,
    });
  });

  app.post('/api/cohorts', requireInstructor, (req, res) => {
    const { code, program, center, schedule, instructorName } = req.body as {
      code?: string;
      program?: string;
      center?: string;
      schedule?: CohortSchedule;
      instructorName?: string;
    };

    const cleanCode = (code || '').trim();
    const cleanProgram = (program || '').trim();
    const cleanCenter = (center || 'Centro de Formación SENA').trim();
    const cleanInstructor = (instructorName || 'Instructor SENA').trim();
    const validSchedule: CohortSchedule =
      schedule === 'Nocturna' || schedule === 'Mixta' ? schedule : 'Diurna';

    if (!cleanCode || !cleanProgram) {
      res.status(400).json({ error: 'El número de ficha y el programa de formación son obligatorios.' });
      return;
    }

    const exists = store.cohorts.some((c) => c.code.toLowerCase() === cleanCode.toLowerCase());
    if (exists) {
      res.status(409).json({ error: `La ficha ${cleanCode} ya se encuentra registrada.` });
      return;
    }

    const newCohort: Cohort = {
      id: `ficha-${cleanCode.replace(/[^a-zA-Z0-9_-]/g, '')}-${Date.now().toString().slice(-4)}`,
      code: cleanCode.slice(0, 32),
      program: cleanProgram.slice(0, 140),
      center: cleanCenter.slice(0, 140),
      schedule: validSchedule,
      status: 'Activa',
      instructorName: cleanInstructor.slice(0, 80),
      createdAt: new Date().toISOString(),
    };

    store.cohorts.unshift(newCohort);
    saveStore(store);
    res.status(201).json({ cohort: newCohort });
  });

  app.patch('/api/cohorts/:id', requireInstructor, (req, res) => {
    const { id } = req.params;
    const { status } = req.body as { status?: CohortStatus };
    const cohort = store.cohorts.find((c) => c.id === id);
    if (!cohort) {
      res.status(404).json({ error: 'Ficha no encontrada.' });
      return;
    }
    if (status === 'Activa' || status === 'Finalizada') {
      cohort.status = status;
    }
    saveStore(store);
    res.json({ cohort });
  });

  app.delete('/api/evaluations/:id', requireInstructor, (req, res) => {
    const { id } = req.params;
    const before = store.evaluations.length;
    store.evaluations = store.evaluations.filter((e) => e.id !== id);
    if (store.evaluations.length === before) {
      res.status(404).json({ error: 'Registro no encontrado.' });
      return;
    }
    saveStore(store);
    res.json({ deleted: true });
  });

  app.put('/api/media', requireInstructor, (req, res) => {
    const { anthemUrl, anthemTitle, institutionalUrl, institutionalTitle } = req.body as {
      anthemUrl?: string;
      anthemTitle?: string;
      institutionalUrl?: string;
      institutionalTitle?: string;
    };

    const now = new Date().toISOString();

    if (typeof anthemUrl === 'string') {
      const videoId = extractYouTubeVideoId(anthemUrl);
      if (videoId === null) {
        res.status(400).json({
          error: 'El enlace del Himno del SENA debe ser una URL válida de YouTube (youtube.com o youtu.be).',
        });
        return;
      }
      store.mediaSettings.anthem = {
        ...store.mediaSettings.anthem,
        title: (anthemTitle || store.mediaSettings.anthem.title).trim().slice(0, 120),
        youtubeUrl: anthemUrl.trim(),
        videoId,
        updatedAt: now,
      };
    }

    if (typeof institutionalUrl === 'string') {
      const videoId = extractYouTubeVideoId(institutionalUrl);
      if (videoId === null) {
        res.status(400).json({
          error:
            'El enlace de Presentación Institucional debe ser una URL válida de YouTube (youtube.com o youtu.be).',
        });
        return;
      }
      store.mediaSettings.institutional = {
        ...store.mediaSettings.institutional,
        title: (institutionalTitle || store.mediaSettings.institutional.title).trim().slice(0, 120),
        youtubeUrl: institutionalUrl.trim(),
        videoId,
        updatedAt: now,
      };
    }

    saveStore(store);
    res.json({ mediaSettings: store.mediaSettings });
  });

  // --- Live Sensibilización Sessions API ---

  app.get('/api/sessions', (_req, res) => {
    const list = Array.from(liveRooms.values())
      .filter((r) => r.status === 'active')
      .map((r) => ({
        code: r.code,
        title: r.title,
        cohortCode: r.cohortCode,
        cohortProgram: r.cohortProgram,
        instructorName: r.instructorName,
        participantsCount: r.participants.length,
        responsesCount: r.responses.filter((resp) => resp.promptId === r.activePrompt.id).length,
        activePromptTitle: r.activePrompt.title,
        createdAt: r.createdAt,
      }));
    res.json({ sessions: list });
  });

  app.post('/api/sessions', (req, res) => {
    const { cohortId, instructorName, title, initialPrompt } = req.body as {
      cohortId?: string;
      instructorName?: string;
      title?: string;
      initialPrompt?: LivePrompt;
    };

    const cohort = store.cohorts.find((c) => c.id === cohortId) || store.cohorts[0];
    const code = generateRoomCode(liveRooms);
    const room: LiveRoomState = {
      code,
      title: (title || 'Sensibilización en Tiempo Real · Reglamento e Identidad')
        .trim()
        .slice(0, 120),
      cohortId: cohort ? cohort.id : 'general',
      cohortCode: cohort ? cohort.code : 'General',
      cohortProgram: cohort ? cohort.program : 'Inducción SENA',
      instructorName: (instructorName || cohort?.instructorName || 'Instructor SENA')
        .trim()
        .slice(0, 80),
      status: 'active',
      activePrompt: initialPrompt || DEFAULT_LIVE_PROMPT,
      revealed: false,
      participants: [],
      responses: [],
      createdAt: new Date().toISOString(),
    };

    liveRooms.set(code, room);
    res.status(201).json({ session: room });
  });

  app.get('/api/sessions/:code', (req, res) => {
    const code = req.params.code.trim().toUpperCase();
    const room = liveRooms.get(code);
    if (!room) {
      res.status(404).json({ error: `No existe una sala activa con el código ${code}.` });
      return;
    }
    res.json({ session: room });
  });

  const httpServer = http.createServer(app);

  // --- WebSocket Server for Real-Time Sensibilización ---
  interface ClientMeta {
    roomCode: string | null;
    participantId: string | null;
  }

  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const clientMeta = new Map<WebSocket, ClientMeta>();

  function broadcastRoom(roomCode: string) {
    const room = liveRooms.get(roomCode);
    if (!room) return;
    const payload = JSON.stringify({ type: 'room:state', room });
    for (const [ws, meta] of clientMeta.entries()) {
      if (meta.roomCode === roomCode && ws.readyState === WebSocket.OPEN) {
        ws.send(payload);
      }
    }
  }

  function removeParticipantFromRoom(ws: WebSocket) {
    const meta = clientMeta.get(ws);
    if (!meta || !meta.roomCode || !meta.participantId) return;
    const room = liveRooms.get(meta.roomCode);
    if (!room) return;
    let stillConnected = false;
    for (const [otherWs, otherMeta] of clientMeta.entries()) {
      if (
        otherWs !== ws &&
        otherWs.readyState === WebSocket.OPEN &&
        otherMeta.roomCode === meta.roomCode &&
        otherMeta.participantId === meta.participantId
      ) {
        stillConnected = true;
        break;
      }
    }
    if (!stillConnected) {
      room.participants = room.participants.filter((p) => p.id !== meta.participantId);
      broadcastRoom(meta.roomCode);
    }
  }

  wss.on('connection', (ws) => {
    clientMeta.set(ws, { roomCode: null, participantId: null });

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as {
          type: string;
          code?: string;
          role?: 'instructor' | 'apprentice';
          participantId?: string;
          participantName?: string;
          prompt?: LivePrompt;
          revealed?: boolean;
          optionId?: string;
          text?: string;
          noteId?: string;
        };

        if (msg.type === 'room:join') {
          const roomCode = (msg.code || '').trim().toUpperCase();
          const room = liveRooms.get(roomCode);
          if (!room) {
            ws.send(
              JSON.stringify({
                type: 'room:error',
                error: `La sala ${roomCode} no existe o ya finalizó.`,
              })
            );
            return;
          }

          removeParticipantFromRoom(ws);

          const participantId =
            (msg.participantId || '').trim() ||
            `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          const participantName = (msg.participantName || 'Participante').trim().slice(0, 60);
          const role = msg.role === 'instructor' ? 'instructor' : 'apprentice';

          clientMeta.set(ws, { roomCode, participantId });

          const existingIdx = room.participants.findIndex((p) => p.id === participantId);
          const participant: LiveParticipant = {
            id: participantId,
            name: participantName,
            role,
            connectedAt: new Date().toISOString(),
          };
          if (existingIdx >= 0) {
            room.participants[existingIdx] = participant;
          } else {
            room.participants.push(participant);
          }

          broadcastRoom(roomCode);
          return;
        }

        const meta = clientMeta.get(ws);
        if (!meta?.roomCode) return;
        const room = liveRooms.get(meta.roomCode);
        if (!room) return;

        if (msg.type === 'instructor:set_prompt' && msg.prompt) {
          room.activePrompt = msg.prompt;
          room.revealed = false;
          broadcastRoom(room.code);
          return;
        }

        if (msg.type === 'instructor:toggle_reveal') {
          room.revealed = Boolean(msg.revealed);
          broadcastRoom(room.code);
          return;
        }

        if (msg.type === 'instructor:highlight_note' && msg.noteId) {
          room.responses = room.responses.map((r) =>
            r.id === msg.noteId ? { ...r, highlighted: !r.highlighted } : r
          );
          broadcastRoom(room.code);
          return;
        }

        if (msg.type === 'instructor:close_session') {
          room.status = 'closed';
          broadcastRoom(room.code);
          return;
        }

        if (msg.type === 'apprentice:submit_response') {
          if (room.status !== 'active') return;
          const promptId = room.activePrompt.id;
          const participantId = meta.participantId || msg.participantId || 'anon';
          const participantName = (msg.participantName || 'Aprendiz').trim().slice(0, 60);

          if (room.activePrompt.mode === 'wall') {
            const cleanText = (msg.text || '').trim().slice(0, 280);
            if (!cleanText) return;
            const note: LiveResponseEntry = {
              id: `resp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              promptId,
              participantId,
              participantName,
              text: cleanText,
              highlighted: false,
              submittedAt: new Date().toISOString(),
            };
            room.responses.unshift(note);
            broadcastRoom(room.code);
            return;
          }

          if (!msg.optionId) return;
          const existingIdx = room.responses.findIndex(
            (r) => r.promptId === promptId && r.participantId === participantId
          );
          const entry: LiveResponseEntry = {
            id:
              existingIdx >= 0
                ? room.responses[existingIdx].id
                : `resp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            promptId,
            participantId,
            participantName,
            optionId: msg.optionId,
            submittedAt: new Date().toISOString(),
          };
          if (existingIdx >= 0) {
            room.responses[existingIdx] = entry;
          } else {
            room.responses.push(entry);
          }
          broadcastRoom(room.code);
        }
      } catch (err) {
        console.error('WebSocket message error:', err);
      }
    });

    ws.on('close', () => {
      removeParticipantFromRoom(ws);
      clientMeta.delete(ws);
    });
  });

  // --- Frontend Serving ---
  const isDev = process.argv.includes('--dev') || process.env.NODE_ENV !== 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.use('/src/assets', express.static(path.join(distPath, 'src/assets')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`SENA Induction server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
