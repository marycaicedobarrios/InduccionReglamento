import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  Moon,
  PlayCircle,
  Radio,
  ShieldCheck,
  Sun,
  UserCheck,
} from 'lucide-react';
import type { ApprenticeSession, Cohort, UserRole } from '../types';
import { FloatingTutorialPlayer } from './FloatingTutorialPlayer';
import { SenaLogo } from './SenaLogo';

interface LandingPortalProps {
  cohorts: Cohort[];
  totalEvaluations: number;
  isDark: boolean;
  onToggleTheme: () => void;
  pendingJoinCode?: string | null;
  onApprenticeValidated: (session: ApprenticeSession) => void;
  onInstructorAuthenticated: (
    token: string,
    mode: 'open' | 'env' | 'claimed' | 'unclaimed',
    username: string
  ) => void;
}

const PLATFORM_CAPABILITIES = [
  {
    index: '01.',
    audience: 'Vista Aprendiz',
    title: 'Identidad Institucional SENA',
    description:
      'Explora el Escudo, la Bandera, el Logosímbolo, los Valores, la Historia y el Himno oficial en formato interactivo.',
    icon: Compass,
  },
  {
    index: '02.',
    audience: 'Vista Aprendiz · Proyección en aula',
    title: 'Simulador del Acuerdo 009 de 2024',
    description:
      'Resuelve casos prácticos analizando naturaleza de la falta, clasificación estimada y ruta institucional con artículos citados.',
    icon: BookOpen,
  },
  {
    index: '03.',
    audience: 'Vista Aprendiz',
    title: 'Evaluación Gamificada y Podio',
    description:
      'Presenta el diagnóstico de 12 ítems por ficha, acumula puntos por racha, desbloquea insignias SENA y consulta el podio.',
    icon: CheckCircle2,
  },
  {
    index: '04.',
    audience: 'Vista Instructor · Tiempo Real',
    title: 'Analítica por Ficha y Sala en Vivo',
    description:
      'Crea y administra fichas, identifica brechas de aprendizaje, exporta consolidados CSV, configura videos y dirige salas WebSocket.',
    icon: Radio,
  },
];

export function LandingPortal({
  cohorts,
  totalEvaluations,
  isDark,
  onToggleTheme,
  pendingJoinCode,
  onApprenticeValidated,
  onInstructorAuthenticated,
}: LandingPortalProps) {
  const activeCohorts = useMemo(
    () => cohorts.filter((c) => c.status === 'Activa'),
    [cohorts]
  );

  const [selectedRole, setSelectedRole] = useState<UserRole>('apprentice');
  const [heroImageError, setHeroImageError] = useState(false);

  // Apprentice identification form state
  const [cohortCodeInput, setCohortCodeInput] = useState<string>(
    () => activeCohorts[0]?.code || ''
  );
  const [fullName, setFullName] = useState('');
  const [documentNumber, setDocumentNumber] = useState('');
  const [email, setEmail] = useState('');
  const [apprenticeLoading, setApprenticeLoading] = useState(false);
  const [apprenticeError, setApprenticeError] = useState<string | null>(null);

  // Instructor direct entry state (passwordless)
  const [instructorLoading, setInstructorLoading] = useState(false);
  const [instructorError, setInstructorError] = useState<string | null>(null);

  // Floating video tutorial state
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [tutorialMode, setTutorialMode] = useState<'expanded' | 'compact'>('expanded');

  const matchedCohort = useMemo(() => {
    const clean = cohortCodeInput.trim().toLowerCase();
    if (!clean) return null;
    return activeCohorts.find((c) => c.code.toLowerCase() === clean) || null;
  }, [activeCohorts, cohortCodeInput]);

  const scrollToAccess = (role?: UserRole) => {
    if (role) {
      setSelectedRole(role);
    }
    const el = document.getElementById('acceso');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openTutorial = (mode: 'expanded' | 'compact' = 'expanded') => {
    setTutorialMode(mode);
    setTutorialOpen(true);
  };

  const handleApprenticeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApprenticeError(null);

    const cleanCode = cohortCodeInput.trim();
    const cleanName = fullName.trim();
    const cleanDoc = documentNumber.trim().replace(/\s+/g, '');
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanCode) {
      setApprenticeError('Ingresa el número de tu Ficha de Caracterización.');
      return;
    }
    if (cleanName.length < 3) {
      setApprenticeError('Ingresa tu nombre completo (mínimo 3 caracteres).');
      return;
    }
    if (!/^[a-zA-Z0-9.-]{5,20}$/.test(cleanDoc)) {
      setApprenticeError(
        'Ingresa un número de documento válido (entre 5 y 20 caracteres, sin espacios).'
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setApprenticeError('Ingresa un correo electrónico válido.');
      return;
    }

    setApprenticeLoading(true);
    try {
      const res = await fetch('/api/apprentices/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cohortCode: cleanCode,
          fullName: cleanName,
          documentNumber: cleanDoc,
          email: cleanEmail,
        }),
      });
      const data = (await res.json()) as {
        apprentice?: {
          id: string;
          cohortId: string;
          cohortCode: string;
          cohortProgram: string;
          fullName: string;
          documentMasked: string;
          attemptsCount: number;
          bestPercentage: number;
          bestPoints: number;
        };
        error?: string;
      };

      if (!res.ok || !data.apprentice) {
        throw new Error(data.error || 'No se pudo validar tu ingreso como aprendiz.');
      }

      onApprenticeValidated({
        id: data.apprentice.id,
        cohortId: data.apprentice.cohortId,
        cohortCode: data.apprentice.cohortCode,
        cohortProgram: data.apprentice.cohortProgram,
        fullName: data.apprentice.fullName,
        documentNumber: cleanDoc,
        documentMasked: data.apprentice.documentMasked,
        email: cleanEmail,
        attemptsCount: data.apprentice.attemptsCount,
        bestPercentage: data.apprentice.bestPercentage,
        bestPoints: data.apprentice.bestPoints,
      });
    } catch (err) {
      setApprenticeError(
        err instanceof Error ? err.message : 'Error de conexión al validar tus datos.'
      );
    } finally {
      setApprenticeLoading(false);
    }
  };

  const enterAsInstructor = async () => {
    setInstructorError(null);
    setInstructorLoading(true);
    try {
      const res = await fetch('/api/instructor/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = (await res.json()) as {
        token?: string;
        mode?: 'open' | 'env' | 'claimed' | 'unclaimed';
        username?: string;
        error?: string;
      };

      if (!res.ok || !data.token) {
        throw new Error(data.error || 'No se pudo abrir el panel del instructor.');
      }

      onInstructorAuthenticated(
        data.token,
        data.mode || 'open',
        data.username || 'Instructor SENA'
      );
    } catch (err) {
      setInstructorError(
        err instanceof Error ? err.message : 'Error de conexión al abrir la vista de instructor.'
      );
    } finally {
      setInstructorLoading(false);
    }
  };

  const handleInstructorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await enterAsInstructor();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F7] dark:bg-[#09131C] text-[#0B2538] dark:text-[#EDF2F7]">
      {/* Top Bar Contract: 3 clean zones */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0E1A24]/95 backdrop-blur-sm border-b border-[#E2E7E4] dark:border-[#1E3142]">
        <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#proposito"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0B2538] dark:text-[#F1F5F9] whitespace-nowrap shrink-0"
          >
            <SenaLogo className="w-8 h-8 shrink-0" decorative />
            <span>Inducción SENA</span>
          </a>

          <nav className="hidden md:flex items-center gap-7" aria-label="Navegación de inicio">
            <a
              href="#proposito"
              className="text-sm font-medium text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Propósito
            </a>
            <a
              href="#acceso"
              className="text-sm font-medium text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Acceso por rol
            </a>
            <a
              href="#modulos"
              className="text-sm font-medium text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Módulos
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollToAccess()}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ingresar a plataforma
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-pressed={isDark}
              className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#172838] hover:bg-[#E5ECE8] dark:hover:bg-[#20364A] border border-[#E2E7E4] dark:border-[#284056] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
                  <span className="hidden lg:inline">Modo claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#0B2538]" aria-hidden="true" />
                  <span className="hidden lg:inline">Modo oscuro</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-10 space-y-16">
        {/* Pending Room Notice when arriving via ?sala=CODE */}
        {pendingJoinCode && (
          <div className="p-4 rounded-xl bg-[#F4F9F2] dark:bg-[#132C1B] border border-[#BBF7D0] dark:border-[#245935] text-sm text-[#14532D] dark:text-[#BBF7D0] flex flex-wrap items-center justify-between gap-3">
            <span>
              Invitación directa a la Sala en Vivo{' '}
              <strong className="font-mono">{pendingJoinCode}</strong>. Valida tu ingreso como
              Aprendiz con tu número de ficha para conectarte de inmediato.
            </span>
          </div>
        )}

        {/* Section 1: Proposition Hero */}
        <section
          id="proposito"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
        >
          <div className="lg:col-span-7 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-8 md:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="flex items-center gap-2.5 text-xs font-medium text-[#4B5D6B] dark:text-[#94A8B8]">
                <SenaLogo className="w-5 h-5 shrink-0" decorative />
                <span>Servicio Nacional de Aprendizaje</span>
                <span aria-hidden="true">·</span>
                <span>Inducción Institucional y Reglamento</span>
              </div>

              <h1
                className="font-bold tracking-tight text-[#0B2538] dark:text-[#F1F5F9] leading-[1.12] max-w-2xl"
                style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.25rem)', textWrap: 'balance' }}
              >
                Apropiación práctica de la Identidad SENA y el Acuerdo 009 de 2024
              </h1>

              <p className="text-base text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed max-w-2xl">
                Plataforma pedagógica para jornadas de inducción presencial e híbrida. Selecciona tu
                rol de ingreso para acceder a la ruta formativa de aprendices o al centro de
                analítica y conducción docente del instructor.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToAccess('apprentice')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Ingresar como Aprendiz
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openTutorial('expanded')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#E4F2DD] dark:bg-[#132C1B] hover:bg-[#D4EACA] dark:hover:bg-[#1A3B24] border border-[#BBF7D0] dark:border-[#245935] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4 text-[#287A00] dark:text-[#4ADE80]" />
                  Ver manual en video
                </button>
                <button
                  type="button"
                  onClick={() => void enterAsInstructor()}
                  disabled={instructorLoading}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#172838] hover:bg-[#E5ECE8] dark:hover:bg-[#20364A] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {instructorLoading ? 'Abriendo panel...' : 'Acceso Instructor'}
                </button>
              </div>

              <div className="pt-5 border-t border-[#E2E7E4] dark:border-[#1E3142] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                <span className="tabular-nums">
                  <strong className="font-semibold text-[#0B2538] dark:text-[#F1F5F9]">
                    {activeCohorts.length}
                  </strong>{' '}
                  fichas activas disponibles
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  <strong className="font-semibold text-[#0B2538] dark:text-[#F1F5F9]">
                    {totalEvaluations}
                  </strong>{' '}
                  evaluaciones consolidadas
                </span>
                <span aria-hidden="true">·</span>
                <span>Acuerdo 009 de 2024 vigente</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#E2E7E4] dark:border-[#1E3142] min-h-[320px] bg-[#0B2538]">
            {!heroImageError ? (
              <img
                src="/src/assets/images/hero_sena_ambiente_1795551821304.jpg"
                alt="Aprendices e instructor SENA en ambiente de formación colaborativo"
                referrerPolicy="no-referrer"
                onError={() => setHeroImageError(true)}
                className="w-full h-full object-cover lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0B2538] to-[#164226] text-white">
                <SenaLogo className="w-12 h-12 mb-3" decorative />
                <p className="text-base font-semibold">Formación Profesional Integral SENA</p>
                <p className="text-xs text-white/75 mt-1">Ser, Saber y Saber Hacer</p>
              </div>
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0B2538]/90 via-[#0B2538]/30 to-transparent"
            />
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white space-y-3">
              <div>
                <p className="text-xs text-white/80">Entornos diferenciados por perfil</p>
                <p className="text-base font-semibold mt-1">
                  Aprendices practican y evalúan; instructores gestionan fichas, analítica y sala en vivo
                </p>
              </div>
              <button
                type="button"
                onClick={() => openTutorial('expanded')}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#287A00] hover:bg-[#39A900] rounded-lg transition-colors cursor-pointer"
              >
                <PlayCircle className="w-4 h-4" aria-hidden="true" />
                Manual tutorial para aprendices
              </button>
            </div>
          </div>
        </section>

        {/* Section 2: Role Selection & Validation Workbench */}
        <section id="acceso" className="scroll-mt-24 space-y-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-2xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
              Selecciona tu rol para ingresar
            </h2>
            <p className="text-sm text-[#4B5D6B] dark:text-[#94A8B8]">
              Valida tu identificación según tu perfil institucional para habilitar las herramientas
              que te corresponden.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Role Selector Cards */}
            <div className="lg:col-span-5 space-y-4">
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('apprentice');
                  setInstructorError(null);
                }}
                className={`w-full text-left p-6 rounded-2xl border transition-colors cursor-pointer space-y-3 ${
                  selectedRole === 'apprentice'
                    ? 'bg-[#F4F9F2] dark:bg-[#132C1B] border-[#287A00] dark:border-[#4ADE80]'
                    : 'bg-white dark:bg-[#101E2B] border-[#E2E7E4] dark:border-[#1E3142] hover:border-[#0B2538] dark:hover:border-[#94A8B8]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5">
                    <GraduationCap
                      className={`w-5 h-5 ${
                        selectedRole === 'apprentice'
                          ? 'text-[#287A00] dark:text-[#4ADE80]'
                          : 'text-[#4B5D6B] dark:text-[#94A8B8]'
                      }`}
                    />
                    <span className="text-base font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                      Soy Aprendiz SENA
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#287A00] dark:text-[#4ADE80] whitespace-nowrap shrink-0">
                    {selectedRole === 'apprentice' ? 'Seleccionado' : 'Elegir'}
                  </span>
                </div>
                <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                  Ingresa con tu número de ficha y datos básicos para explorar la Identidad SENA,
                  analizar casos del Reglamento, presentar tu evaluación y unirte a la Sala en Vivo.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRole('instructor');
                  setApprenticeError(null);
                }}
                className={`w-full text-left p-6 rounded-2xl border transition-colors cursor-pointer space-y-3 ${
                  selectedRole === 'instructor'
                    ? 'bg-[#F4F9F2] dark:bg-[#132C1B] border-[#287A00] dark:border-[#4ADE80]'
                    : 'bg-white dark:bg-[#101E2B] border-[#E2E7E4] dark:border-[#1E3142] hover:border-[#0B2538] dark:hover:border-[#94A8B8]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5">
                    <ShieldCheck
                      className={`w-5 h-5 ${
                        selectedRole === 'instructor'
                          ? 'text-[#287A00] dark:text-[#4ADE80]'
                          : 'text-[#4B5D6B] dark:text-[#94A8B8]'
                      }`}
                    />
                    <span className="text-base font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                      Soy Instructor SENA
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#287A00] dark:text-[#4ADE80] whitespace-nowrap shrink-0">
                    {selectedRole === 'instructor' ? 'Seleccionado' : 'Elegir'}
                  </span>
                </div>
                <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                  Acceso directo sin usuario ni contraseña para gestionar fichas, consultar
                  resultados e identificar brechas, exportar CSV, actualizar videos y dirigir
                  sesiones en vivo.
                </p>
              </button>
            </div>

            {/* Right Column: Active Role Validation Form */}
            <div className="lg:col-span-7 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 sm:p-8">
              {selectedRole === 'apprentice' ? (
                <form onSubmit={handleApprenticeSubmit} className="space-y-5">
                  <div className="border-b border-[#E2E7E4] dark:border-[#1E3142] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-[#287A00] dark:text-[#6EE748]">
                        Validación de Aprendiz
                      </p>
                      <h3 className="text-lg font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                        Datos básicos de identificación y número de ficha
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => openTutorial('compact')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#287A00] dark:text-[#4ADE80] bg-[#F4F9F2] dark:bg-[#132C1B] hover:bg-[#E4F2DD] dark:hover:bg-[#1A3B24] border border-[#BBF7D0] dark:border-[#245935] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                    >
                      <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Ver tutorial flotante
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="landing-ficha"
                        className="block text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]"
                      >
                        Número de ficha
                      </label>
                      <input
                        id="landing-ficha"
                        type="text"
                        list="active-cohorts-list"
                        value={cohortCodeInput}
                        onChange={(e) => setCohortCodeInput(e.target.value)}
                        placeholder="Ej. 2904512"
                        maxLength={32}
                        className="w-full h-11 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] font-mono text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
                      />
                      <datalist id="active-cohorts-list">
                        {activeCohorts.map((c) => (
                          <option key={c.id} value={c.code}>
                            {c.program} ({c.schedule})
                          </option>
                        ))}
                      </datalist>

                      {matchedCohort ? (
                        <p className="text-xs text-[#15803D] dark:text-[#4ADE80]">
                          Ficha encontrada: <strong>{matchedCohort.code}</strong> ·{' '}
                          {matchedCohort.program} ({matchedCohort.schedule})
                        </p>
                      ) : activeCohorts.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                            Fichas activas:
                          </span>
                          {activeCohorts.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setCohortCodeInput(c.code)}
                              className="px-2.5 py-1 text-xs font-mono font-semibold rounded-md bg-[#F2F5F3] dark:bg-[#172838] text-[#0B2538] dark:text-[#E2E8F0] hover:bg-[#E4F2DD] dark:hover:bg-[#132C1B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            >
                              {c.code}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[#B45309] dark:text-[#FBBF24]">
                          Aún no hay fichas activas registradas; el instructor debe crear una primero.
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="landing-fullname"
                        className="block text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]"
                      >
                        Nombre completo
                      </label>
                      <input
                        id="landing-fullname"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ej. Laura Camila Gómez Ríos"
                        maxLength={100}
                        className="w-full h-11 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="landing-document"
                          className="block text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]"
                        >
                          Número de documento (TI / CC / CE)
                        </label>
                        <input
                          id="landing-document"
                          type="text"
                          value={documentNumber}
                          onChange={(e) =>
                            setDocumentNumber(
                              e.target.value.replace(/[^a-zA-Z0-9.-]/g, '').slice(0, 20)
                            )
                          }
                          placeholder="Ej. 1036944821"
                          maxLength={20}
                          className="w-full h-11 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] font-mono text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="landing-email"
                          className="block text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]"
                        >
                          Correo electrónico
                        </label>
                        <input
                          id="landing-email"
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

                  {apprenticeError && (
                    <p className="text-sm text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#2D1518] border border-[#FECACA] dark:border-[#7F1D1D] rounded-lg px-4 py-2.5">
                      {apprenticeError}
                    </p>
                  )}

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                      Si ya te habías registrado en la ficha, conservaremos tu historial.
                    </p>
                    <button
                      type="submit"
                      disabled={apprenticeLoading || activeCohorts.length === 0}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <UserCheck className="w-4 h-4" />
                      {apprenticeLoading ? 'Validando ingreso...' : 'Ingresar como Aprendiz'}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleInstructorSubmit} className="space-y-5">
                  <div className="border-b border-[#E2E7E4] dark:border-[#1E3142] pb-4 space-y-1">
                    <p className="text-xs font-medium text-[#287A00] dark:text-[#6EE748]">
                      Acceso Directo Docente
                    </p>
                    <h3 className="text-lg font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                      Entorno del Instructor sin usuario ni contraseña
                    </h3>
                  </div>

                  <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                    Ingresa directamente al panel del instructor para administrar fichas de
                    caracterización, revisar analítica por aprendiz, exportar consolidados CSV,
                    configurar los videos institucionales y dirigir la Sala en Vivo.
                  </p>

                  <div className="rounded-xl bg-[#F4F9F2] dark:bg-[#132C1B] border border-[#BBF7D0] dark:border-[#245935] p-4 text-xs text-[#14532D] dark:text-[#BBF7D0] space-y-1">
                    <p className="font-semibold">Acceso libre habilitado para revisión del prototipo</p>
                    <p>
                      No se requiere usuario ni contraseña. Haz clic en el botón inferior para
                      abrir todas las herramientas del instructor.
                    </p>
                  </div>

                  {instructorError && (
                    <p className="text-sm text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#2D1518] border border-[#FECACA] dark:border-[#7F1D1D] rounded-lg px-4 py-2.5">
                      {instructorError}
                    </p>
                  )}

                  <div className="pt-1 flex flex-wrap items-center justify-end">
                    <button
                      type="submit"
                      disabled={instructorLoading}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      {instructorLoading ? 'Abriendo panel...' : 'Ingresar como Instructor'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* Section 3: Capabilities by Role */}
        <section id="modulos" className="scroll-mt-24 space-y-5">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
              Entornos y funciones por rol
            </h2>
            <p className="text-sm text-[#4B5D6B] dark:text-[#94A8B8]">
              Cada perfil accede únicamente a las herramientas diseñadas para su función en la
              jornada de inducción.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {PLATFORM_CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.index}
                  className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-xl p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                      <span className="font-mono font-semibold text-[#0B2538] dark:text-[#E2E8F0]">
                        {item.index}
                      </span>
                      <Icon className="w-4 h-4 text-[#287A00] dark:text-[#4ADE80]" />
                    </div>
                    <h3 className="text-base font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-[#287A00] dark:text-[#6EE748]">
                      {item.audience}
                    </p>
                    <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E7E4] dark:border-[#1E3142] bg-white dark:bg-[#0E1A24]">
        <div className="max-w-[1360px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
          <div className="inline-flex items-center gap-2.5">
            <SenaLogo className="w-5 h-5 shrink-0" decorative />
            <span>
              Servicio Nacional de Aprendizaje · Plataforma de Inducción SENA
            </span>
          </div>
          <span>Acuerdo 009 de 2024 · Identidad, Reglamento y Seguimiento</span>
        </div>
      </footer>

      {!tutorialOpen && (
        <button
          type="button"
          onClick={() => openTutorial('expanded')}
          aria-label="Abrir manual tutorial en video en ventana flotante"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 text-xs font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] rounded-xl shadow-lg border border-white/15 transition-transform hover:scale-[1.02] cursor-pointer"
        >
          <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Manual tutorial</span>
        </button>
      )}

      <FloatingTutorialPlayer
        isOpen={tutorialOpen}
        mode={tutorialMode}
        onModeChange={setTutorialMode}
        onClose={() => setTutorialOpen(false)}
        onGoToAccess={() => scrollToAccess('apprentice')}
      />
    </div>
  );
}
