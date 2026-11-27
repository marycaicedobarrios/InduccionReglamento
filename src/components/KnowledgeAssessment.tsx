import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Lock,
  RotateCcw,
  ShieldCheck,
  Trophy,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { ASSESSMENT_QUESTIONS, AXIS_LABELS, SENA_BADGES } from '../data/senaContent';
import type {
  AppSection,
  ApprenticeSession,
  AxisId,
  Cohort,
  EvaluationRecord,
  LeaderboardEntry,
} from '../types';
import { SenaLogo } from './SenaLogo';

interface KnowledgeAssessmentProps {
  cohorts: Cohort[];
  apprenticeSession?: ApprenticeSession | null;
  onSubmitted: (record: EvaluationRecord) => void;
  onRegistered?: () => void;
  onNavigate: (section: AppSection) => void;
}

interface ConfirmedState {
  selectedOptionId: string;
  isCorrect: boolean;
  earnedPoints: number;
  streakAfter: number;
}

interface RegisteredSummary {
  isReturning: boolean;
  fullName: string;
  documentMasked: string;
  attemptsCount: number;
  bestPercentage: number;
  bestPoints: number;
}

function getAppropriationStatus(pct: number): {
  label: string;
  textClass: string;
  bgClass: string;
} {
  if (pct >= 75) {
    return {
      label: 'Apropiado',
      textClass: 'text-[#15803D] dark:text-[#4ADE80]',
      bgClass: 'bg-[#F2FAF4] dark:bg-[#132C1B]',
    };
  }
  if (pct >= 50) {
    return {
      label: 'Por reforzar',
      textClass: 'text-[#B45309] dark:text-[#FBBF24]',
      bgClass: 'bg-[#FFFBEB] dark:bg-[#2B2110]',
    };
  }
  return {
    label: 'Brecha crítica',
    textClass: 'text-[#B91C1C] dark:text-[#F87171]',
    bgClass: 'bg-[#FEF2F2] dark:bg-[#2D1518]',
  };
}

export function KnowledgeAssessment({
  cohorts,
  apprenticeSession,
  onSubmitted,
  onRegistered,
  onNavigate,
}: KnowledgeAssessmentProps) {
  const activeCohorts = useMemo(
    () => cohorts.filter((c) => c.status === 'Activa'),
    [cohorts]
  );

  const [step, setStep] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [cohortId, setCohortId] = useState<string>(() => apprenticeSession?.cohortId || '');
  const [apprenticeName, setApprenticeName] = useState(
    () => apprenticeSession?.fullName || ''
  );
  const [documentNumber, setDocumentNumber] = useState(
    () => apprenticeSession?.documentNumber || ''
  );
  const [email, setEmail] = useState(() => apprenticeSession?.email || '');
  const [registering, setRegistering] = useState(false);
  const [registrationBanner, setRegistrationBanner] = useState<RegisteredSummary | null>(() =>
    apprenticeSession
      ? {
          isReturning: apprenticeSession.attemptsCount > 0,
          fullName: apprenticeSession.fullName,
          documentMasked: apprenticeSession.documentMasked,
          attemptsCount: apprenticeSession.attemptsCount,
          bestPercentage: apprenticeSession.bestPercentage,
          bestPoints: apprenticeSession.bestPoints,
        }
      : null
  );

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState<Record<string, ConfirmedState>>({});
  const [livePoints, setLivePoints] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);

  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resultRecord, setResultRecord] = useState<EvaluationRecord | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);

  const selectedCohortId = useMemo(() => {
    if (cohortId && activeCohorts.some((c) => c.id === cohortId)) {
      return cohortId;
    }
    return activeCohorts[0]?.id || '';
  }, [cohortId, activeCohorts]);

  const selectedCohort = useMemo(
    () => activeCohorts.find((c) => c.id === selectedCohortId) || null,
    [activeCohorts, selectedCohortId]
  );

  const fetchLeaderboard = useCallback(async (targetCohortId: string) => {
    if (!targetCohortId) {
      setLeaderboard([]);
      return;
    }
    setLoadingLeaderboard(true);
    try {
      const res = await fetch(`/api/leaderboard?cohortId=${encodeURIComponent(targetCohortId)}`);
      if (!res.ok) return;
      const data = (await res.json()) as { leaderboard?: LeaderboardEntry[] };
      setLeaderboard(data.leaderboard || []);
    } catch {
      // ignore transient fetch failure
    } finally {
      setLoadingLeaderboard(false);
    }
  }, []);

  useEffect(() => {
    if (step === 'intro' && selectedCohortId) {
      fetchLeaderboard(selectedCohortId);
    }
  }, [step, selectedCohortId, fetchLeaderboard]);

  const currentQuestion = ASSESSMENT_QUESTIONS[currentIdx];
  const confirmedCount = Object.keys(confirmed).length;
  const allConfirmed = confirmedCount === ASSESSMENT_QUESTIONS.length;
  const currentConfirmed = currentQuestion ? confirmed[currentQuestion.id] : undefined;
  const currentPickedOption = currentQuestion ? answers[currentQuestion.id] : undefined;

  const missedQuestions = useMemo(() => {
    if (!resultRecord) return [];
    return ASSESSMENT_QUESTIONS.filter(
      (q) => resultRecord.answers[q.id] !== q.correctOptionId
    );
  }, [resultRecord]);

  const validateRegistrationInputs = (): string | null => {
    if (!selectedCohortId) {
      return 'No hay una ficha activa disponible para presentar la evaluación.';
    }
    if (apprenticeName.trim().length < 3) {
      return 'Ingresa tu nombre completo (mínimo 3 caracteres).';
    }
    const cleanDoc = documentNumber.trim().replace(/\s+/g, '');
    if (!/^[a-zA-Z0-9.-]{5,20}$/.test(cleanDoc)) {
      return 'Ingresa un número de documento válido (entre 5 y 20 caracteres, sin espacios).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      return 'Ingresa un correo electrónico válido (por ejemplo, @soy.sena.edu.co).';
    }
    return null;
  };

  const registerApprenticeOnServer = async (): Promise<RegisteredSummary | null> => {
    const validationErr = validateRegistrationInputs();
    if (validationErr) {
      setErrorMsg(validationErr);
      return null;
    }

    setRegistering(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/apprentices/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cohortId: selectedCohortId,
          fullName: apprenticeName.trim(),
          documentNumber: documentNumber.trim().replace(/\s+/g, ''),
          email: email.trim().toLowerCase(),
        }),
      });
      const data = (await res.json()) as {
        isReturning?: boolean;
        apprentice?: {
          fullName: string;
          documentMasked: string;
          attemptsCount: number;
          bestPercentage: number;
          bestPoints: number;
        };
        error?: string;
      };
      if (!res.ok || !data.apprentice) {
        throw new Error(data.error || 'No se pudo completar el registro del aprendiz.');
      }
      const summary: RegisteredSummary = {
        isReturning: Boolean(data.isReturning),
        fullName: data.apprentice.fullName,
        documentMasked: data.apprentice.documentMasked,
        attemptsCount: data.apprentice.attemptsCount,
        bestPercentage: data.apprentice.bestPercentage,
        bestPoints: data.apprentice.bestPoints,
      };
      setRegistrationBanner(summary);
      onRegistered?.();
      return summary;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error de conexión al registrar aprendiz.');
      return null;
    } finally {
      setRegistering(false);
    }
  };

  const handleOnlyRegister = async () => {
    await registerApprenticeOnServer();
  };

  const handleStartQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    const reg = await registerApprenticeOnServer();
    if (!reg) return;

    setStartedAt(Date.now());
    setCurrentIdx(0);
    setAnswers({});
    setConfirmed({});
    setLivePoints(0);
    setCurrentStreak(0);
    setMaxStreak(0);
    setErrorMsg(null);
    setStep('quiz');
  };

  const handleConfirmCurrentQuestion = () => {
    if (!currentQuestion) return;
    const picked = answers[currentQuestion.id];
    if (!picked || confirmed[currentQuestion.id]) return;

    const isCorrect = picked === currentQuestion.correctOptionId;
    const nextStreak = isCorrect ? currentStreak + 1 : 0;
    const streakBonus = isCorrect ? Math.min(100, (nextStreak - 1) * 25) : 0;
    const earnedPoints = isCorrect ? 100 + streakBonus : 0;

    setConfirmed((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        selectedOptionId: picked,
        isCorrect,
        earnedPoints,
        streakAfter: nextStreak,
      },
    }));
    setCurrentStreak(nextStreak);
    setMaxStreak((prev) => Math.max(prev, nextStreak));
    setLivePoints((prev) => prev + earnedPoints);
    setErrorMsg(null);
  };

  const handleNextOrAdvance = () => {
    if (currentIdx < ASSESSMENT_QUESTIONS.length - 1) {
      setCurrentIdx((i) => i + 1);
    }
  };

  const handleSubmit = async () => {
    if (!allConfirmed) {
      setErrorMsg('Confirma las 12 preguntas antes de finalizar la evaluación.');
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    const durationSeconds = Math.max(15, Math.round((Date.now() - startedAt) / 1000));

    try {
      const response = await fetch('/api/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cohortId: selectedCohortId,
          apprenticeName: apprenticeName.trim(),
          documentNumber: documentNumber.trim().replace(/\s+/g, ''),
          email: email.trim().toLowerCase(),
          durationSeconds,
          answers,
        }),
      });

      const payload = (await response.json()) as {
        evaluation?: EvaluationRecord;
        leaderboard?: LeaderboardEntry[];
        error?: string;
      };

      if (!response.ok || !payload.evaluation) {
        throw new Error(payload.error || 'No se pudo guardar la evaluación.');
      }

      setResultRecord(payload.evaluation);
      if (Array.isArray(payload.leaderboard)) {
        setLeaderboard(payload.leaderboard);
      }
      onSubmitted(payload.evaluation);
      setStep('result');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error de conexión al guardar.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setConfirmed({});
    setCurrentIdx(0);
    setLivePoints(0);
    setCurrentStreak(0);
    setMaxStreak(0);
    setResultRecord(null);
    setErrorMsg(null);
    setStep('intro');
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E2E7E4] dark:border-[#1E3142] pb-6 space-y-2 max-w-3xl">
        <p className="text-xs font-medium text-[#4B5D6B] dark:text-[#94A8B8]">
          Diagnóstico Gamificado · 12 ítems en 4 ejes · Puntos, rachas e insignias SENA
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
          Evaluación y Registro de Aprendices
        </h1>
        <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
          Regístrate en tu Ficha de Caracterización, responde con retroalimentación inmediata, suma
          puntos por racha y desbloquea las insignias del Reglamento y la Identidad SENA.
        </p>
      </div>

      {/* Step 1: Intro, Registration & Cohort Leaderboard */}
      {step === 'intro' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleStartQuiz}
            className="lg:col-span-7 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 sm:p-8 space-y-6"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                Registro formal del aprendiz por ficha
              </h2>
              <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                Si ya te registraste previamente en la misma ficha con tu documento, reconoceremos
                tu historial e intentos anteriores.
              </p>
            </div>

            {activeCohorts.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#FFFBEB] dark:bg-[#2B2110] border border-[#FDE68A] dark:border-[#78350F] text-sm text-[#92400E] dark:text-[#FDE68A]">
                Actualmente no hay fichas en estado <strong>Activa</strong>. Solicita al instructor
                habilitar o crear una ficha en el Panel del Instructor.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="eval-cohort"
                    className="block text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]"
                  >
                    Ficha de Caracterización activa
                  </label>
                  <select
                    id="eval-cohort"
                    value={selectedCohortId}
                    onChange={(e) => {
                      setCohortId(e.target.value);
                      setRegistrationBanner(null);
                    }}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
                  >
                    {activeCohorts.map((c) => (
                      <option key={c.id} value={c.id}>
                        Ficha {c.code} · {c.program} ({c.schedule})
                      </option>
                    ))}
                  </select>
                  {selectedCohort && (
                    <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                      {selectedCohort.center} · Instructor: {selectedCohort.instructorName}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="eval-name"
                    className="block text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]"
                  >
                    Nombre completo del aprendiz
                  </label>
                  <input
                    id="eval-name"
                    type="text"
                    value={apprenticeName}
                    onChange={(e) => setApprenticeName(e.target.value)}
                    placeholder="Ej. Mariana Zapata Ríos"
                    maxLength={100}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="eval-doc"
                      className="block text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]"
                    >
                      Número de documento (TI / CC / CE)
                    </label>
                    <input
                      id="eval-doc"
                      type="text"
                      value={documentNumber}
                      onChange={(e) =>
                        setDocumentNumber(e.target.value.replace(/[^a-zA-Z0-9.-]/g, '').slice(0, 20))
                      }
                      placeholder="Ej. 1036944821"
                      maxLength={20}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] font-mono text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="eval-email"
                      className="block text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]"
                    >
                      Correo electrónico
                    </label>
                    <input
                      id="eval-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nombre@soy.sena.edu.co"
                      maxLength={120}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
                    />
                  </div>
                </div>
              </div>
            )}

            {registrationBanner && (
              <div className="p-4 rounded-xl bg-[#F2FAF4] dark:bg-[#132C1B] border border-[#BBF7D0] dark:border-[#1E462B] flex items-start gap-3">
                <UserCheck className="w-5 h-5 text-[#15803D] dark:text-[#4ADE80] shrink-0 mt-0.5" />
                <div className="text-xs space-y-1 text-[#14532D] dark:text-[#BBF7D0]">
                  <p className="font-bold">
                    {registrationBanner.isReturning
                      ? `Perfil reconocido: ${registrationBanner.fullName} (${registrationBanner.documentMasked})`
                      : `Aprendiz registrado en la ficha: ${registrationBanner.fullName} (${registrationBanner.documentMasked})`}
                  </p>
                  <p className="tabular-nums">
                    {registrationBanner.attemptsCount > 0
                      ? `Intentos previos: ${registrationBanner.attemptsCount} · Mejor apropiación: ${registrationBanner.bestPercentage}% (${registrationBanner.bestPoints} pts).`
                      : 'Asistencia e identidad registradas correctamente. Ya puedes iniciar la evaluación cuando estés listo.'}
                  </p>
                </div>
              </div>
            )}

            {errorMsg && (
              <p className="text-sm text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#2D1518] border border-[#FECACA] dark:border-[#7F1D1D] rounded-lg px-4 py-2.5">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={registering || activeCohorts.length === 0}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {registering ? 'Registrando...' : 'Registrar e iniciar evaluación'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                disabled={registering || activeCohorts.length === 0}
                onClick={handleOnlyRegister}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#172838] hover:bg-[#E2E7E4] dark:hover:bg-[#20364A] disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <UserCheck className="w-4 h-4" />
                Solo registrar perfil en ficha
              </button>
            </div>
          </form>

          {/* Right Column: Rules + Live Cohort Podio */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[#0B2538] dark:text-[#F1F5F9]">
                  <Trophy className="w-5 h-5 text-[#287A00] dark:text-[#4ADE80]" />
                  <h2 className="text-base font-bold">
                    Podio de la Ficha {selectedCohort?.code || ''}
                  </h2>
                </div>
                <span className="text-xs font-mono text-[#4B5D6B] dark:text-[#94A8B8]">Top 5</span>
              </div>

              {loadingLeaderboard ? (
                <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] py-4">
                  Consultando tabla de posiciones...
                </p>
              ) : leaderboard.length === 0 ? (
                <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] py-4">
                  Aún no hay evaluaciones en esta ficha. Sé el primero en liderar el podio.
                </p>
              ) : (
                <div className="divide-y divide-[#E2E7E4] dark:divide-[#1E3142]">
                  {leaderboard.map((entry) => (
                    <div
                      key={`${entry.rank}-${entry.documentMasked}-${entry.createdAt}`}
                      className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                            entry.rank === 1
                              ? 'bg-[#287A00] text-white'
                              : entry.rank === 2
                              ? 'bg-[#0B2538] dark:bg-[#1D4B6E] text-white'
                              : 'bg-[#F2F5F3] dark:bg-[#152636] text-[#0B2538] dark:text-[#F1F5F9]'
                          }`}
                        >
                          #{entry.rank}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0B2538] dark:text-[#F1F5F9] truncate">
                            {entry.apprenticeName}
                          </p>
                          <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] truncate">
                            {entry.documentMasked} · {entry.levelTitle}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold font-mono tabular-nums text-[#287A00] dark:text-[#4ADE80]">
                          {entry.gamificationPoints} pts
                        </p>
                        <p className="text-xs font-mono tabular-nums text-[#4B5D6B] dark:text-[#94A8B8]">
                          {entry.percentage}% · Racha {entry.maxStreak}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-[#0B2538] dark:text-[#F1F5F9]">
                <ClipboardCheck className="w-5 h-5 text-[#287A00] dark:text-[#4ADE80]" />
                <h2 className="text-base font-bold">Mecánica de Puntos e Insignias</h2>
              </div>
              <div className="space-y-2 text-xs text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                <p>
                  <strong className="text-[#0B2538] dark:text-[#F1F5F9]">100 pts base</strong> por
                  cada acierto +{' '}
                  <strong className="text-[#0B2538] dark:text-[#F1F5F9]">
                    bono progresivo de racha
                  </strong>{' '}
                  (+25, +50, +75, hasta +100 pts extra por respuestas consecutivas) +{' '}
                  <strong className="text-[#0B2538] dark:text-[#F1F5F9]">50 pts</strong> por
                  eficiencia (≥9 aciertos en ≤6 min).
                </p>
                <p>
                  Desbloquea hasta{' '}
                  <strong className="text-[#0B2538] dark:text-[#F1F5F9]">6 insignias SENA</strong>{' '}
                  y alcanza el rango máximo{' '}
                  <strong className="text-[#287A00] dark:text-[#4ADE80]">Embajador SENA</strong>.
                </p>
              </div>
              <div className="pt-2 border-t border-[#E2E7E4] dark:border-[#1E3142] grid grid-cols-2 gap-2">
                {SENA_BADGES.slice(0, 4).map((b) => (
                  <div
                    key={b.id}
                    className="p-2.5 rounded-lg bg-[#F7F8F7] dark:bg-[#152636] border border-[#E2E7E4] dark:border-[#1E3142]"
                  >
                    <p className="text-xs font-bold text-[#0B2538] dark:text-[#F1F5F9] truncate">
                      {b.title}
                    </p>
                    <p className="text-[11px] text-[#4B5D6B] dark:text-[#94A8B8] truncate">
                      {b.criterion}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Active Gamified Quiz */}
      {step === 'quiz' && currentQuestion && (
        <div className="max-w-3xl bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Gamified Top HUD */}
          <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-[#F7F8F7] dark:bg-[#0D1822] border border-[#E2E7E4] dark:border-[#1E3142]">
            <div className="space-y-0.5">
              <p className="text-[11px] text-[#4B5D6B] dark:text-[#94A8B8]">Puntos acumulados</p>
              <p className="text-lg font-bold font-mono tabular-nums text-[#287A00] dark:text-[#4ADE80]">
                {livePoints} pts
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="text-[11px] text-[#4B5D6B] dark:text-[#94A8B8]">Racha actual</p>
              <p className="text-lg font-bold font-mono tabular-nums text-[#0B2538] dark:text-[#F1F5F9] inline-flex items-center gap-1.5">
                <Flame
                  className={`w-4 h-4 ${
                    currentStreak >= 2
                      ? 'text-[#D97706] dark:text-[#FBBF24]'
                      : 'text-[#64748B] dark:text-[#64748B]'
                  }`}
                />
                x{currentStreak}
              </p>
            </div>
            <div className="space-y-0.5 text-right">
              <p className="text-[11px] text-[#4B5D6B] dark:text-[#94A8B8]">Mejor racha</p>
              <p className="text-lg font-bold font-mono tabular-nums text-[#0B2538] dark:text-[#F1F5F9]">
                x{maxStreak}
              </p>
            </div>
          </div>

          {/* Progress Header */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
              <span>
                Pregunta{' '}
                <strong className="text-[#0B2538] dark:text-[#F1F5F9] tabular-nums">
                  {currentIdx + 1}
                </strong>{' '}
                de <span className="tabular-nums">{ASSESSMENT_QUESTIONS.length}</span> ·{' '}
                {AXIS_LABELS[currentQuestion.axisId]}
              </span>
              <span className="tabular-nums font-mono">
                Confirmadas: {confirmedCount}/{ASSESSMENT_QUESTIONS.length}
              </span>
            </div>

            <div className="w-full h-2 bg-[#E9EEEC] dark:bg-[#152636] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#287A00] dark:bg-[#4ADE80] transition-all duration-200"
                style={{
                  width: `${Math.round((confirmedCount / ASSESSMENT_QUESTIONS.length) * 100)}%`,
                }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {ASSESSMENT_QUESTIONS.map((q, idx) => {
                const isCurrent = idx === currentIdx;
                const qConf = confirmed[q.id];
                const canJump = Boolean(qConf) || idx <= confirmedCount;
                return (
                  <button
                    key={q.id}
                    type="button"
                    disabled={!canJump}
                    onClick={() => canJump && setCurrentIdx(idx)}
                    className={`w-8 h-8 rounded-lg font-mono text-xs font-semibold transition-colors ${
                      isCurrent
                        ? 'bg-[#0B2538] dark:bg-[#2E8B00] text-white cursor-pointer'
                        : qConf?.isCorrect
                        ? 'bg-[#E4F2DD] dark:bg-[#15311E] text-[#1E5C00] dark:text-[#6EE748] cursor-pointer'
                        : qConf && !qConf.isCorrect
                        ? 'bg-[#FEE2E2] dark:bg-[#3A181B] text-[#B91C1C] dark:text-[#FCA5A5] cursor-pointer'
                        : 'bg-[#F2F5F3] dark:bg-[#152636] text-[#94A3B8] dark:text-[#475569] cursor-not-allowed'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-xs font-medium text-[#287A00] dark:text-[#6EE748]">
              {currentQuestion.topicLabel}
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[#0B2538] dark:text-[#F1F5F9] leading-snug">
              {currentQuestion.prompt}
            </h2>

            <div className="space-y-2.5 pt-1">
              {currentQuestion.options.map((opt, idx) => {
                const isPicked = currentPickedOption === opt.id;
                const isLocked = Boolean(currentConfirmed);
                const isTrueOption = opt.id === currentQuestion.correctOptionId;

                let cardStyle =
                  'border-[#E2E7E4] dark:border-[#1E3142] bg-white dark:bg-[#0D1822] hover:border-[#0B2538] dark:hover:border-[#4ADE80]';
                if (isLocked) {
                  if (isTrueOption) {
                    cardStyle =
                      'border-[#15803D] dark:border-[#4ADE80] bg-[#F2FAF4] dark:bg-[#132C1B]';
                  } else if (isPicked && !isTrueOption) {
                    cardStyle =
                      'border-[#DC2626] dark:border-[#F87171] bg-[#FEF2F2] dark:bg-[#2D1518]';
                  } else {
                    cardStyle =
                      'border-[#E2E7E4] dark:border-[#1E3142] bg-white dark:bg-[#0D1822] opacity-70';
                  }
                } else if (isPicked) {
                  cardStyle =
                    'border-[#287A00] dark:border-[#4ADE80] bg-[#F4F9F2] dark:bg-[#132C1B]';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt.id }))
                    }
                    className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3.5 ${
                      isLocked ? 'cursor-default' : 'cursor-pointer'
                    } ${cardStyle}`}
                  >
                    <span
                      className={`font-mono text-xs font-bold mt-0.5 shrink-0 ${
                        isPicked || (isLocked && isTrueOption)
                          ? 'text-[#287A00] dark:text-[#4ADE80]'
                          : 'text-[#4B5D6B] dark:text-[#94A8B8]'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="text-sm text-[#0B2538] dark:text-[#F1F5F9] leading-relaxed">
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Immediate Feedback Banner after Confirming */}
          {currentConfirmed && (
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                currentConfirmed.isCorrect
                  ? 'bg-[#F2FAF4] dark:bg-[#132C1B] border-[#BBF7D0] dark:border-[#1E462B]'
                  : 'bg-[#FEF2F2] dark:bg-[#2D1518] border-[#FECACA] dark:border-[#7F1D1D]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {currentConfirmed.isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80] shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#B91C1C] dark:text-[#F87171] shrink-0" />
                  )}
                  <span
                    className={`text-sm font-bold ${
                      currentConfirmed.isCorrect
                        ? 'text-[#15803D] dark:text-[#4ADE80]'
                        : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                    }`}
                  >
                    {currentConfirmed.isCorrect
                      ? `¡Acierto! +${currentConfirmed.earnedPoints} pts`
                      : 'Oportunidad de refuerzo · Racha reiniciada'}
                  </span>
                </div>
                {currentConfirmed.isCorrect && (
                  <span className="text-xs font-mono font-semibold tabular-nums text-[#15803D] dark:text-[#4ADE80]">
                    Racha x{currentConfirmed.streakAfter}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#0B2538] dark:text-[#E2E8F0] leading-relaxed">
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          {errorMsg && (
            <p className="text-sm text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#2D1518] border border-[#FECACA] dark:border-[#7F1D1D] rounded-lg px-4 py-2.5">
              {errorMsg}
            </p>
          )}

          <div className="pt-4 border-t border-[#E2E7E4] dark:border-[#1E3142] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#172838] hover:bg-[#E2E7E4] dark:hover:bg-[#20364A] disabled:opacity-40 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Anterior
            </button>

            {!currentConfirmed ? (
              <button
                type="button"
                disabled={!currentPickedOption}
                onClick={handleConfirmCurrentQuestion}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] disabled:opacity-40 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                Confirmar respuesta
              </button>
            ) : currentIdx < ASSESSMENT_QUESTIONS.length - 1 ? (
              <button
                type="button"
                onClick={handleNextOrAdvance}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B2538] dark:bg-[#1D4B6E] hover:bg-[#163750] dark:hover:bg-[#245C87] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                Siguiente pregunta
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!allConfirmed || submitting}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] disabled:opacity-50 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                {submitting ? 'Registrando resultado...' : 'Finalizar y ver insignia'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Step 3: Gamified Result Report */}
      {step === 'result' && resultRecord && (
        <div className="space-y-8">
          <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-6">
              <div className="flex items-start gap-4">
                <SenaLogo className="w-11 h-11 shrink-0 mt-0.5" decorative />
                <div className="space-y-1.5">
                  <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                    {resultRecord.apprenticeName} · {resultRecord.documentMasked} · Intento #
                    <span className="font-mono tabular-nums">{resultRecord.attemptNumber}</span>
                  </p>
                  <h2 className="text-2xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                    Nivel alcanzado: {resultRecord.levelTitle}
                  </h2>
                </div>
              </div>

              {(() => {
                const st = getAppropriationStatus(resultRecord.percentage);
                return (
                  <div
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold shrink-0 ${st.bgClass} ${st.textClass}`}
                  >
                    {resultRecord.percentage >= 75 ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                    <span>{st.label}</span>
                  </div>
                );
              })()}
            </div>

            {/* Gamified Metrics Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#F4F9F2] dark:bg-[#132C1B] border border-[#BBF7D0] dark:border-[#1E462B]">
                <p className="text-xs text-[#15803D] dark:text-[#86EFAC]">Puntaje gamificado</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#14532D] dark:text-[#4ADE80] mt-1">
                  {resultRecord.gamificationPoints} pts
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F8F7] dark:bg-[#152636] border border-[#E2E7E4] dark:border-[#1E3142]">
                <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">Apropiación normativa</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#0B2538] dark:text-[#F1F5F9] mt-1">
                  {resultRecord.percentage}% ({resultRecord.score}/{resultRecord.maxScore})
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F8F7] dark:bg-[#152636] border border-[#E2E7E4] dark:border-[#1E3142]">
                <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">Racha máxima</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#0B2538] dark:text-[#F1F5F9] mt-1">
                  x{resultRecord.maxStreak}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F8F7] dark:bg-[#152636] border border-[#E2E7E4] dark:border-[#1E3142]">
                <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">Insignias obtenidas</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#0B2538] dark:text-[#F1F5F9] mt-1">
                  {resultRecord.earnedBadges.length}/{SENA_BADGES.length}
                </p>
              </div>
            </div>

            {/* Axis Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {(
                ['identidad', 'derechos_deberes', 'faltas_debido_proceso', 'etapa_tramites'] as AxisId[]
              ).map((axis) => {
                const entry = resultRecord.axisBreakdown[axis];
                const st = getAppropriationStatus(entry.percentage);
                return (
                  <div
                    key={axis}
                    className="p-4 rounded-xl bg-[#F7F8F7] dark:bg-[#152636] border border-[#E2E7E4] dark:border-[#1E3142] space-y-2.5"
                  >
                    <p className="text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] leading-snug">
                      {AXIS_LABELS[axis]}
                    </p>
                    <div className="flex items-baseline justify-between">
                      <span className="text-xl font-bold font-mono tabular-nums text-[#0B2538] dark:text-[#F1F5F9]">
                        {entry.percentage}%
                      </span>
                      <span className={`text-xs font-semibold ${st.textClass}`}>{st.label}</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#E2E7E4] dark:bg-[#1E3142] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#287A00] dark:bg-[#4ADE80]"
                        style={{ width: `${entry.percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* SENA Badges Grid */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 text-[#0B2538] dark:text-[#F1F5F9]">
                <Award className="w-4 h-4 text-[#287A00] dark:text-[#4ADE80]" />
                <h3 className="text-sm font-bold">Insignias SENA de Inducción</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {SENA_BADGES.map((badge) => {
                  const unlocked = resultRecord.earnedBadges.includes(badge.id);
                  return (
                    <div
                      key={badge.id}
                      className={`p-4 rounded-xl border flex items-start gap-3 ${
                        unlocked
                          ? 'bg-[#F4F9F2] dark:bg-[#132C1B] border-[#287A00] dark:border-[#4ADE80]'
                          : 'bg-[#F7F8F7] dark:bg-[#0D1822] border-[#E2E7E4] dark:border-[#1E3142] opacity-65'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          unlocked
                            ? 'bg-[#287A00] text-white'
                            : 'bg-[#E2E7E4] dark:bg-[#1E3142] text-[#64748B] dark:text-[#94A8B8]'
                        }`}
                      >
                        {unlocked ? (
                          <ShieldCheck className="w-4 h-4" />
                        ) : (
                          <Lock className="w-4 h-4" />
                        )}
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-xs font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                          {badge.title}
                        </p>
                        <p className="text-[11px] text-[#3E5160] dark:text-[#CBD5E1] leading-snug">
                          {badge.description}
                        </p>
                        <p className="text-[11px] font-medium text-[#287A00] dark:text-[#4ADE80] pt-0.5">
                          {unlocked ? 'Desbloqueada' : `Meta: ${badge.criterion}`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#172838] hover:bg-[#E2E7E4] dark:hover:bg-[#20364A] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                Volver al registro o reintentar
              </button>
              <button
                type="button"
                onClick={() => onNavigate('sala-viva')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B2538] dark:bg-[#1D4B6E] hover:bg-[#163750] dark:hover:bg-[#245C87] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                Ir a Sala de Sensibilización en Vivo
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Updated Cohort Podio */}
          {leaderboard.length > 0 && (
            <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-[#0B2538] dark:text-[#F1F5F9]">
                  <Trophy className="w-5 h-5 text-[#287A00] dark:text-[#4ADE80]" />
                  <h3 className="text-lg font-bold">Podio actualizado de la ficha (Top 5)</h3>
                </div>
                <span className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                  Ordenado por puntos gamificados
                </span>
              </div>
              <div className="divide-y divide-[#E2E7E4] dark:divide-[#1E3142]">
                {leaderboard.map((entry) => {
                  const isMe =
                    entry.apprenticeName === resultRecord.apprenticeName &&
                    entry.documentMasked === resultRecord.documentMasked;
                  return (
                    <div
                      key={`${entry.rank}-${entry.documentMasked}-${entry.createdAt}`}
                      className={`py-3.5 px-3 rounded-lg flex items-center justify-between gap-4 ${
                        isMe ? 'bg-[#F4F9F2] dark:bg-[#132C1B]' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-sm font-bold tabular-nums text-[#0B2538] dark:text-[#F1F5F9] w-8">
                          #{entry.rank}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0B2538] dark:text-[#F1F5F9] truncate">
                            {entry.apprenticeName}
                            {isMe ? ' (Tú)' : ''}
                          </p>
                          <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                            {entry.documentMasked} · {entry.levelTitle} · {entry.earnedBadgesCount}{' '}
                            insignia(s)
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold font-mono tabular-nums text-[#287A00] dark:text-[#4ADE80]">
                          {entry.gamificationPoints} pts
                        </p>
                        <p className="text-xs font-mono tabular-nums text-[#4B5D6B] dark:text-[#94A8B8]">
                          {entry.percentage}% · Racha x{entry.maxStreak}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {missedQuestions.length > 0 && (
            <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                  Puntos clave para reforzar ({missedQuestions.length})
                </h3>
                <p className="text-sm text-[#4B5D6B] dark:text-[#94A8B8]">
                  Revisa la explicación normativa de los ítems donde hubo oportunidad de mejora.
                </p>
              </div>
              <div className="divide-y divide-[#E2E7E4] dark:divide-[#1E3142]">
                {missedQuestions.map((q) => {
                  const correctOpt = q.options.find((o) => o.id === q.correctOptionId);
                  return (
                    <div key={q.id} className="py-5 first:pt-1 last:pb-1 space-y-2">
                      <p className="text-xs font-medium text-[#4B5D6B] dark:text-[#94A8B8]">
                        {AXIS_LABELS[q.axisId]} · {q.topicLabel}
                      </p>
                      <p className="text-sm font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                        {q.prompt}
                      </p>
                      <p className="text-sm text-[#15803D] dark:text-[#4ADE80] font-medium">
                        Respuesta correcta: {correctOpt?.text}
                      </p>
                      <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                        {q.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
