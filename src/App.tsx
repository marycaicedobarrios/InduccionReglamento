import { useCallback, useEffect, useRef, useState } from 'react';
import { HomeOverview } from './components/HomeOverview';
import { IdentityLab } from './components/IdentityLab';
import { InstructorDashboard } from './components/InstructorDashboard';
import { KnowledgeAssessment } from './components/KnowledgeAssessment';
import { LandingPortal } from './components/LandingPortal';
import { LiveSensibilizacion } from './components/LiveSensibilizacion';
import { Navbar } from './components/Navbar';
import { RegulationSimulator } from './components/RegulationSimulator';
import { SenaLogo } from './components/SenaLogo';
import type {
  AppSection,
  ApprenticeProfile,
  ApprenticeSession,
  AxisId,
  Cohort,
  CohortComparisonRow,
  EvaluationAnalytics,
  EvaluationRecord,
  MediaSettings,
  UserRole,
} from './types';

function mapAxisToPromptId(axisId: AxisId): string {
  switch (axisId) {
    case 'identidad':
      return 'dyn-valor-ficha';
    case 'derechos_deberes':
      return 'dyn-epp-taller';
    case 'faltas_debido_proceso':
      return 'dyn-termometro-debido-proceso';
    case 'etapa_tramites':
      return 'dyn-muro-compromiso';
    default:
      return 'dyn-dilema-zajuna';
  }
}

export default function App() {
  const [sessionRole, setSessionRole] = useState<UserRole | null>(null);
  const [apprenticeSession, setApprenticeSession] = useState<ApprenticeSession | null>(null);
  const [instructorUsername, setInstructorUsername] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<AppSection>('inicio');
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedCohortId, setSelectedCohortId] = useState<string>('all');
  const [evaluations, setEvaluations] = useState<EvaluationRecord[]>([]);
  const [apprentices, setApprentices] = useState<ApprenticeProfile[]>([]);
  const [analytics, setAnalytics] = useState<EvaluationAnalytics | null>(null);
  const [publicTotalEvaluations, setPublicTotalEvaluations] = useState<number>(0);
  const [cohortComparison, setCohortComparison] = useState<CohortComparisonRow[]>([]);
  const [mediaSettings, setMediaSettings] = useState<MediaSettings | null>(null);
  const [loadingData, setLoadingData] = useState<boolean>(false);

  // Security: instructor Bearer token is kept strictly in React memory (never localStorage/sessionStorage)
  const [instructorToken, setInstructorToken] = useState<string | null>(null);

  const [initialJoinCode, setInitialJoinCode] = useState<string | null>(null);
  const [preselectedPromptId, setPreselectedPromptId] = useState<string | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sena-theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [isThemeBlurring, setIsThemeBlurring] = useState<boolean>(false);
  const [isThemeTransitioning, setIsThemeTransitioning] = useState<boolean>(false);
  const themeTimersRef = useRef<number[]>([]);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    return () => {
      themeTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleToggleTheme = () => {
    themeTimersRef.current.forEach((id) => window.clearTimeout(id));
    themeTimersRef.current = [];

    const nextDark = !isDark;
    setIsThemeTransitioning(true);
    setIsThemeBlurring(true);

    const flipTimer = window.setTimeout(() => {
      setIsDark(nextDark);
      try {
        localStorage.setItem('sena-theme', nextDark ? 'dark' : 'light');
      } catch {
        // ignore storage restrictions
      }
    }, 180);

    const unblurTimer = window.setTimeout(() => {
      setIsThemeBlurring(false);
    }, 320);

    const finishTimer = window.setTimeout(() => {
      setIsThemeTransitioning(false);
    }, 950);

    themeTimersRef.current = [flipTimer, unblurTimer, finishTimer];
  };

  const fetchCohorts = useCallback(async () => {
    try {
      const res = await fetch('/api/cohorts');
      if (!res.ok) return;
      const data = (await res.json()) as { cohorts: Cohort[] };
      setCohorts(data.cohorts || []);
    } catch {
      // ignore initial error
    }
  }, []);

  const fetchMedia = useCallback(async () => {
    try {
      const res = await fetch('/api/media');
      if (!res.ok) return;
      const data = (await res.json()) as { mediaSettings: MediaSettings };
      if (data.mediaSettings) {
        setMediaSettings(data.mediaSettings);
      }
    } catch {
      // ignore initial error
    }
  }, []);

  const fetchPublicAnalytics = useCallback(async (cohortId: string) => {
    try {
      const query =
        cohortId && cohortId !== 'all' ? `?cohortId=${encodeURIComponent(cohortId)}` : '';
      const res = await fetch(`/api/evaluations${query}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        totalEvaluations?: number;
        analytics?: EvaluationAnalytics;
      };
      if (typeof data.totalEvaluations === 'number') {
        setPublicTotalEvaluations(data.totalEvaluations);
      }
      if (data.analytics) {
        setAnalytics((prev) => prev || data.analytics || null);
      }
    } catch {
      // ignore transient error
    }
  }, []);

  const fetchInstructorOverview = useCallback(
    async (token: string | null, cohortId: string) => {
      setLoadingData(true);
      try {
        const query =
          cohortId && cohortId !== 'all' ? `?cohortId=${encodeURIComponent(cohortId)}` : '';
        const headers: Record<string, string> = {};
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
        const res = await fetch(`/api/instructor/overview${query}`, { headers });
        if (!res.ok) return;
        const data = (await res.json()) as {
          evaluations: EvaluationRecord[];
          apprentices: ApprenticeProfile[];
          analytics: EvaluationAnalytics;
          cohortComparison: CohortComparisonRow[];
          mediaSettings: MediaSettings;
        };
        setEvaluations(data.evaluations || []);
        setApprentices(data.apprentices || []);
        setAnalytics(data.analytics || null);
        setCohortComparison(data.cohortComparison || []);
        if (data.mediaSettings) setMediaSettings(data.mediaSettings);
      } catch {
        // ignore transient error
      } finally {
        setLoadingData(false);
      }
    },
    []
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('sala');
    if (roomParam) {
      setInitialJoinCode(roomParam.toUpperCase());
    }
    fetchCohorts();
    fetchMedia();
  }, [fetchCohorts, fetchMedia]);

  useEffect(() => {
    fetchPublicAnalytics(selectedCohortId);
    if (sessionRole === 'instructor') {
      fetchInstructorOverview(instructorToken, selectedCohortId);
    }
  }, [selectedCohortId, sessionRole, instructorToken, fetchPublicAnalytics, fetchInstructorOverview]);

  const handleApprenticeValidated = (session: ApprenticeSession) => {
    setApprenticeSession(session);
    setInstructorToken(null);
    setInstructorUsername(null);
    setSessionRole('apprentice');
    setActiveSection(initialJoinCode ? 'sala-viva' : 'inicio');
    fetchCohorts();
  };

  const handleInstructorValidated = (
    token: string,
    _mode: 'open' | 'env' | 'claimed' | 'unclaimed',
    username?: string
  ) => {
    setApprenticeSession(null);
    setInstructorToken(token);
    setInstructorUsername(username || 'Instructor SENA');
    setSessionRole('instructor');
    setActiveSection('instructor');
    fetchInstructorOverview(token, selectedCohortId);
  };

  const handleEvaluationSubmitted = (record: EvaluationRecord) => {
    setApprenticeSession((prev) =>
      prev
        ? {
            ...prev,
            attemptsCount: Math.max(prev.attemptsCount + 1, record.attemptNumber),
            bestPercentage: Math.max(prev.bestPercentage, record.percentage),
            bestPoints: Math.max(prev.bestPoints, record.gamificationPoints),
          }
        : prev
    );
    fetchCohorts();
    fetchPublicAnalytics(selectedCohortId);
    if (sessionRole === 'instructor') {
      fetchInstructorOverview(instructorToken, selectedCohortId);
    }
  };

  const handleApprenticeRegistered = () => {
    fetchCohorts();
    if (sessionRole === 'instructor') {
      fetchInstructorOverview(instructorToken, selectedCohortId);
    }
  };

  const handleCohortCreated = (newCohort: Cohort) => {
    setCohorts((prev) => [newCohort, ...prev]);
    setSelectedCohortId(newCohort.id);
    if (sessionRole === 'instructor') {
      fetchInstructorOverview(instructorToken, newCohort.id);
    }
  };

  const handleCohortUpdated = (updated: Cohort) => {
    setCohorts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    if (sessionRole === 'instructor') {
      fetchInstructorOverview(instructorToken, selectedCohortId);
    }
  };

  const handleEvaluationDeleted = () => {
    fetchCohorts();
    fetchPublicAnalytics(selectedCohortId);
    if (sessionRole === 'instructor') {
      fetchInstructorOverview(instructorToken, selectedCohortId);
    }
  };

  const handleLogout = async () => {
    if (instructorToken) {
      try {
        await fetch('/api/instructor/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${instructorToken}` },
        });
      } catch {
        // ignore network error on logout
      }
    }
    setSessionRole(null);
    setApprenticeSession(null);
    setInstructorToken(null);
    setInstructorUsername(null);
    setEvaluations([]);
    setApprentices([]);
    setCohortComparison([]);
    setActiveSection('inicio');
  };

  const handleLaunchLiveForGap = (axisId: AxisId) => {
    setPreselectedPromptId(mapAxisToPromptId(axisId));
    setInitialJoinCode(null);
    setActiveSection('sala-viva');
  };

  const themeWrapperClass = `min-h-screen flex flex-col bg-[#F7F8F7] dark:bg-[#09131C] text-[#0B2538] dark:text-[#EDF2F7] theme-shell ${
    isThemeBlurring ? 'theme-blurring' : ''
  } ${isThemeTransitioning ? 'theme-transitioning' : ''}`;

  if (!sessionRole) {
    return (
      <div className={themeWrapperClass}>
        <LandingPortal
          cohorts={cohorts}
          totalEvaluations={publicTotalEvaluations}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          pendingJoinCode={initialJoinCode}
          onApprenticeValidated={handleApprenticeValidated}
          onInstructorAuthenticated={handleInstructorValidated}
        />
      </div>
    );
  }

  const roleSummary =
    sessionRole === 'instructor'
      ? `Instructor · ${instructorUsername || 'Instructor SENA'}`
      : apprenticeSession
      ? `Aprendiz · ${apprenticeSession.fullName} (Ficha ${apprenticeSession.cohortCode})`
      : 'Aprendiz SENA';

  return (
    <div className={themeWrapperClass}>
      <Navbar
        role={sessionRole}
        roleSummary={roleSummary}
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onLogout={handleLogout}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-10">
        {sessionRole === 'apprentice' && (
          <>
            {activeSection === 'inicio' && (
              <HomeOverview
                onNavigate={setActiveSection}
                totalCohorts={cohorts.length}
                totalEvaluations={publicTotalEvaluations}
                apprenticeSession={apprenticeSession}
              />
            )}

            {activeSection === 'identidad' && (
              <IdentityLab mediaSettings={mediaSettings} onNavigate={setActiveSection} />
            )}

            {activeSection === 'reglamento' && <RegulationSimulator />}

            {activeSection === 'evaluacion' && (
              <KnowledgeAssessment
                cohorts={cohorts}
                apprenticeSession={apprenticeSession}
                onSubmitted={handleEvaluationSubmitted}
                onRegistered={handleApprenticeRegistered}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'sala-viva' && (
              <LiveSensibilizacion
                cohorts={cohorts}
                initialJoinCode={initialJoinCode}
                preselectedPromptId={preselectedPromptId}
                lockedRole="apprentice"
                defaultParticipantName={apprenticeSession?.fullName}
              />
            )}
          </>
        )}

        {sessionRole === 'instructor' && (
          <>
            {activeSection === 'instructor' && (
              <InstructorDashboard
                instructorToken={instructorToken}
                onLogout={handleLogout}
                cohorts={cohorts}
                selectedCohortId={selectedCohortId}
                onSelectCohort={setSelectedCohortId}
                evaluations={evaluations}
                apprentices={apprentices}
                analytics={analytics}
                cohortComparison={cohortComparison}
                mediaSettings={mediaSettings}
                loading={loadingData}
                onCohortCreated={handleCohortCreated}
                onCohortUpdated={handleCohortUpdated}
                onEvaluationDeleted={handleEvaluationDeleted}
                onMediaUpdated={setMediaSettings}
                onLaunchLiveForGap={handleLaunchLiveForGap}
              />
            )}

            {activeSection === 'sala-viva' && (
              <LiveSensibilizacion
                cohorts={cohorts}
                initialJoinCode={initialJoinCode}
                preselectedPromptId={preselectedPromptId}
                lockedRole="instructor"
                defaultParticipantName={instructorUsername || 'Instructor SENA'}
              />
            )}

            {activeSection === 'identidad' && (
              <IdentityLab mediaSettings={mediaSettings} onNavigate={setActiveSection} />
            )}

            {activeSection === 'reglamento' && <RegulationSimulator />}
          </>
        )}
      </main>

      <footer className="border-t border-[#E2E7E4] dark:border-[#1E3142] bg-white dark:bg-[#0E1A24]">
        <div className="max-w-[1360px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
          <div className="inline-flex items-center gap-2.5">
            <SenaLogo className="w-5 h-5 shrink-0" decorative />
            <span>
              Servicio Nacional de Aprendizaje · {roleSummary}
            </span>
          </div>
          <div className="flex items-center gap-5">
            {sessionRole === 'instructor' ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveSection('instructor')}
                  className="hover:text-[#0B2538] dark:hover:text-white cursor-pointer"
                >
                  Panel Instructor
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('sala-viva')}
                  className="hover:text-[#0B2538] dark:hover:text-white cursor-pointer"
                >
                  Sala en Vivo
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('identidad')}
                  className="hover:text-[#0B2538] dark:hover:text-white cursor-pointer"
                >
                  Identidad
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('reglamento')}
                  className="hover:text-[#0B2538] dark:hover:text-white cursor-pointer"
                >
                  Reglamento
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setActiveSection('identidad')}
                  className="hover:text-[#0B2538] dark:hover:text-white cursor-pointer"
                >
                  Identidad
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('reglamento')}
                  className="hover:text-[#0B2538] dark:hover:text-white cursor-pointer"
                >
                  Reglamento
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('evaluacion')}
                  className="hover:text-[#0B2538] dark:hover:text-white cursor-pointer"
                >
                  Evaluación
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('sala-viva')}
                  className="hover:text-[#0B2538] dark:hover:text-white cursor-pointer"
                >
                  Sala en Vivo
                </button>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
