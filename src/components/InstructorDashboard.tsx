import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  LogOut,
  Plus,
  Radio,
  Search,
  Trash2,
  TrendingUp,
  Video,
} from 'lucide-react';
import { AXIS_LABELS, SENA_BADGES } from '../data/senaContent';
import type {
  ApprenticeProfile,
  AxisId,
  Cohort,
  CohortComparisonRow,
  CohortSchedule,
  CohortStatus,
  EvaluationAnalytics,
  EvaluationRecord,
  MediaSettings,
} from '../types';
import { SenaLogo } from './SenaLogo';

interface InstructorDashboardProps {
  instructorToken: string | null;
  onLogout: () => void;
  cohorts: Cohort[];
  selectedCohortId: string;
  onSelectCohort: (cohortId: string) => void;
  evaluations: EvaluationRecord[];
  apprentices: ApprenticeProfile[];
  analytics: EvaluationAnalytics | null;
  cohortComparison: CohortComparisonRow[];
  mediaSettings: MediaSettings | null;
  loading: boolean;
  onCohortCreated: (cohort: Cohort) => void;
  onCohortUpdated: (cohort: Cohort) => void;
  onEvaluationDeleted: (id: string) => void;
  onMediaUpdated: (media: MediaSettings) => void;
  onLaunchLiveForGap: (axisId: AxisId) => void;
}

function getGapBadgeText(pct: number): { label: string; colorClass: string } {
  if (pct >= 75) return { label: 'Apropiado', colorClass: 'text-[#15803D] dark:text-[#4ADE80]' };
  if (pct >= 50) return { label: 'Por reforzar', colorClass: 'text-[#B45309] dark:text-[#FBBF24]' };
  return { label: 'Brecha crítica', colorClass: 'text-[#B91C1C] dark:text-[#F87171]' };
}

export function InstructorDashboard({
  instructorToken,
  onLogout,
  cohorts,
  selectedCohortId,
  onSelectCohort,
  evaluations,
  apprentices,
  analytics,
  cohortComparison,
  mediaSettings,
  loading,
  onCohortCreated,
  onCohortUpdated,
  onEvaluationDeleted,
  onMediaUpdated,
  onLaunchLiveForGap,
}: InstructorDashboardProps) {

  const [searchQuery, setSearchQuery] = useState('');
  const [recordsTab, setRecordsTab] = useState<'evaluations' | 'apprentices'>('evaluations');
  const [showNewCohort, setShowNewCohort] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newProgram, setNewProgram] = useState('');
  const [newCenter, setNewCenter] = useState('');
  const [newSchedule, setNewSchedule] = useState<CohortSchedule>('Diurna');
  const [newInstructor, setNewInstructor] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [savingCohort, setSavingCohort] = useState(false);
  const [togglingCohortId, setTogglingCohortId] = useState<string | null>(null);

  const [anthemTitle, setAnthemTitle] = useState('');
  const [anthemUrl, setAnthemUrl] = useState('');
  const [institutionalTitle, setInstitutionalTitle] = useState('');
  const [institutionalUrl, setInstitutionalUrl] = useState('');
  const [savingMedia, setSavingMedia] = useState(false);
  const [mediaFeedback, setMediaFeedback] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (mediaSettings) {
      setAnthemTitle(mediaSettings.anthem.title);
      setAnthemUrl(mediaSettings.anthem.youtubeUrl);
      setInstitutionalTitle(mediaSettings.institutional.title);
      setInstitutionalUrl(mediaSettings.institutional.youtubeUrl);
    }
  }, [mediaSettings]);

  const cohortLookup = useMemo(() => {
    const map = new Map<string, Cohort>();
    for (const c of cohorts) map.set(c.id, c);
    return map;
  }, [cohorts]);

  const badgeTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const b of SENA_BADGES) map.set(b.id, b.title);
    return map;
  }, []);

  const filteredEvaluations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return evaluations;
    return evaluations.filter(
      (ev) =>
        ev.apprenticeName.toLowerCase().includes(q) ||
        (ev.documentNumber || ev.documentMasked).toLowerCase().includes(q) ||
        (ev.email || '').toLowerCase().includes(q) ||
        (cohortLookup.get(ev.cohortId)?.code || '').toLowerCase().includes(q)
    );
  }, [evaluations, searchQuery, cohortLookup]);

  const filteredApprentices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return apprentices;
    return apprentices.filter(
      (ap) =>
        ap.fullName.toLowerCase().includes(q) ||
        ap.documentNumber.toLowerCase().includes(q) ||
        ap.email.toLowerCase().includes(q) ||
        (cohortLookup.get(ap.cohortId)?.code || '').toLowerCase().includes(q)
    );
  }, [apprentices, searchQuery, cohortLookup]);

  const authHeaders = useMemo(() => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (instructorToken) {
      headers.Authorization = `Bearer ${instructorToken}`;
    }
    return headers;
  }, [instructorToken]);

  const handleCreateCohort = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newProgram.trim()) {
      setFormError('Ingresa el número de ficha y el nombre del programa.');
      return;
    }
    setSavingCohort(true);
    setFormError(null);
    try {
      const res = await fetch('/api/cohorts', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          code: newCode.trim(),
          program: newProgram.trim(),
          center: newCenter.trim() || 'Centro de Formación SENA',
          schedule: newSchedule,
          instructorName: newInstructor.trim() || 'Instructor SENA',
        }),
      });
      const data = (await res.json()) as { cohort?: Cohort; error?: string };
      if (!res.ok || !data.cohort) {
        throw new Error(data.error || 'No se pudo crear la ficha.');
      }
      onCohortCreated(data.cohort);
      setNewCode('');
      setNewProgram('');
      setNewCenter('');
      setNewSchedule('Diurna');
      setNewInstructor('');
      setShowNewCohort(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error al registrar la ficha.');
    } finally {
      setSavingCohort(false);
    }
  };

  const handleToggleCohortStatus = async (cohortId: string, currentStatus: CohortStatus) => {
    const nextStatus: CohortStatus = currentStatus === 'Activa' ? 'Finalizada' : 'Activa';
    setTogglingCohortId(cohortId);
    try {
      const res = await fetch(`/api/cohorts/${cohortId}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { cohort?: Cohort };
      if (res.ok && data.cohort) {
        onCohortUpdated(data.cohort);
      }
    } catch {
      // ignore transient error
    } finally {
      setTogglingCohortId(null);
    }
  };

  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMedia(true);
    setMediaFeedback(null);
    try {
      const res = await fetch('/api/media', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({
          anthemTitle: anthemTitle.trim(),
          anthemUrl: anthemUrl.trim(),
          institutionalTitle: institutionalTitle.trim(),
          institutionalUrl: institutionalUrl.trim(),
        }),
      });
      const data = (await res.json()) as { mediaSettings?: MediaSettings; error?: string };
      if (!res.ok || !data.mediaSettings) {
        throw new Error(data.error || 'No se pudieron actualizar los videos.');
      }
      onMediaUpdated(data.mediaSettings);
      setMediaFeedback({
        type: 'ok',
        text: 'Enlaces multimedia actualizados. Ya están visibles en Identidad SENA.',
      });
    } catch (err) {
      setMediaFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error al guardar los enlaces de YouTube.',
      });
    } finally {
      setSavingMedia(false);
    }
  };

  const handleDeleteEval = async (id: string) => {
    try {
      const headers: Record<string, string> = {};
      if (instructorToken) {
        headers.Authorization = `Bearer ${instructorToken}`;
      }
      const res = await fetch(`/api/evaluations/${id}`, {
        method: 'DELETE',
        headers,
      });
      if (res.ok) {
        onEvaluationDeleted(id);
      }
    } catch {
      // ignore transient error
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Ficha',
      'Aprendiz',
      'Documento',
      'Correo',
      'Intento',
      'Puntaje',
      'Porcentaje',
      'Puntos_Gamificacion',
      'Racha_Maxima',
      'Nivel_SENA',
      'Insignias',
      'Identidad_%',
      'Derechos_Deberes_%',
      'Faltas_Debido_Proceso_%',
      'Etapa_Tramites_%',
      'Fecha',
    ];
    const rows = filteredEvaluations.map((ev) => {
      const cohortCode = cohortLookup.get(ev.cohortId)?.code || ev.cohortId;
      const badgeLabels = (ev.earnedBadges || [])
        .map((id) => badgeTitleMap.get(id) || id)
        .join(' | ');
      return [
        cohortCode,
        `"${ev.apprenticeName.replace(/"/g, '""')}"`,
        `"${(ev.documentNumber || ev.documentMasked).replace(/"/g, '""')}"`,
        `"${(ev.email || '').replace(/"/g, '""')}"`,
        ev.attemptNumber || 1,
        `${ev.score}/${ev.maxScore}`,
        `${ev.percentage}%`,
        ev.gamificationPoints || 0,
        ev.maxStreak || 0,
        `"${(ev.levelTitle || '').replace(/"/g, '""')}"`,
        `"${badgeLabels.replace(/"/g, '""')}"`,
        `${ev.axisBreakdown.identidad.percentage}%`,
        `${ev.axisBreakdown.derechos_deberes.percentage}%`,
        `${ev.axisBreakdown.faltas_debido_proceso.percentage}%`,
        `${ev.axisBreakdown.etapa_tramites.percentage}%`,
        new Date(ev.createdAt).toLocaleDateString('es-CO'),
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `consolidado-induccion-sena-${selectedCohortId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header + Cohort Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <SenaLogo className="w-11 h-11 shrink-0 mt-1" decorative />
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#4B5D6B] dark:text-[#94A8B8]">
              Analítica Multi-Ficha · Gestión de Aprendices y Videos Institucionales
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
              Panel del Instructor SENA
            </h1>
            <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
              Compara apropiación entre grupos, revisa aprendices inscritos con su documento y correo,
              configura los videos del Himno y Presentación y lanza sensibilización en vivo.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <select
            aria-label="Filtrar por ficha de caracterización"
            value={selectedCohortId}
            onChange={(e) => onSelectCohort(e.target.value)}
            className="h-10 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
          >
            <option value="all">Todas las fichas ({cohorts.length})</option>
            {cohorts.map((c) => (
              <option key={c.id} value={c.id}>
                Ficha {c.code} · {c.program} ({c.status})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowNewCohort((prev) => !prev)}
            className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-white bg-[#0B2538] dark:bg-[#1D4B6E] hover:bg-[#163750] dark:hover:bg-[#245C87] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Nueva ficha
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#172838] hover:bg-[#E2E7E4] dark:hover:bg-[#20364A] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            Salir al inicio
          </button>
        </div>
      </div>

      {/* Inline Create Cohort Form */}
      {showNewCohort && (
        <form
          onSubmit={handleCreateCohort}
          className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0B2538] dark:text-[#F1F5F9]">
              Registrar nueva Ficha de Caracterización
            </h2>
            <button
              type="button"
              onClick={() => setShowNewCohort(false)}
              className="text-xs font-semibold text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white cursor-pointer"
            >
              Cancelar
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <input
              type="text"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder="Número de ficha (ej. 3014820)"
              className="h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B]"
            />
            <input
              type="text"
              value={newProgram}
              onChange={(e) => setNewProgram(e.target.value)}
              placeholder="Programa de formación"
              className="h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B]"
            />
            <input
              type="text"
              value={newCenter}
              onChange={(e) => setNewCenter(e.target.value)}
              placeholder="Centro de formación"
              className="h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B]"
            />
            <select
              aria-label="Jornada de la ficha"
              value={newSchedule}
              onChange={(e) => setNewSchedule(e.target.value as CohortSchedule)}
              className="h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9]"
            >
              <option value="Diurna">Jornada Diurna</option>
              <option value="Nocturna">Jornada Nocturna</option>
              <option value="Mixta">Jornada Mixta</option>
            </select>
            <input
              type="text"
              value={newInstructor}
              onChange={(e) => setNewInstructor(e.target.value)}
              placeholder="Instructor líder"
              className="h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B]"
            />
          </div>
          {formError && <p className="text-xs text-[#B91C1C] dark:text-[#FCA5A5]">{formError}</p>}
          <button
            type="submit"
            disabled={savingCohort}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] rounded-lg cursor-pointer"
          >
            {savingCohort ? 'Guardando...' : 'Guardar ficha'}
          </button>
        </form>
      )}

      {/* 4 KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-xl p-5 space-y-1.5">
          <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">Aprendices / Evaluaciones</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0B2538] dark:text-[#F1F5F9]">
            {loading ? '—' : `${apprentices.length} / ${analytics?.totalEvaluations ?? 0}`}
          </p>
          <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
            Registrados vs. intentos enviados
          </p>
        </div>

        <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-xl p-5 space-y-1.5">
          <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">Apropiación y puntaje medio</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0B2538] dark:text-[#F1F5F9]">
            {loading
              ? '—'
              : `${analytics?.averagePercentage ?? 0}% · ${analytics?.averagePoints ?? 0} pts`}
          </p>
          <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">Meta sugerida: 75%</p>
        </div>

        <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-xl p-5 space-y-1.5">
          <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">Tasa de aprobación (≥75%)</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#15803D] dark:text-[#4ADE80]">
            {loading ? '—' : `${analytics?.passRate ?? 0}%`}
          </p>
          <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">Nivel apropiado en selección</p>
        </div>

        <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-xl p-5 space-y-1.5">
          <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">Eje prioritario a reforzar</p>
          <p className="text-sm font-bold text-[#0B2538] dark:text-[#F1F5F9] leading-snug pt-0.5">
            {analytics?.weakestAxis ? analytics.weakestAxis.label : 'Sin registros'}
          </p>
          <p className="text-xs font-mono tabular-nums text-[#B45309] dark:text-[#FBBF24]">
            {analytics?.weakestAxis
              ? `${analytics.weakestAxis.averagePercentage}% de acierto`
              : 'Esperando evaluaciones'}
          </p>
        </div>
      </div>

      {/* Multi-Cohort Comparison Table */}
      <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-[#E2E7E4] dark:border-[#1E3142] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#0B2538] dark:text-[#F1F5F9]">
              Comparativa Multi-Ficha
            </h2>
            <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
              Monitorea participación, promedio de puntos y brechas entre tus diferentes grupos.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#4B5D6B] dark:text-[#94A8B8]">
            {cohortComparison.length} ficha(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E7E4] dark:border-[#1E3142] bg-[#F7F8F7] dark:bg-[#152636] text-xs font-semibold text-[#4B5D6B] dark:text-[#94A8B8]">
                <th className="py-3 px-5">Ficha y Programa</th>
                <th className="py-3 px-3">Jornada</th>
                <th className="py-3 px-3">Estado</th>
                <th className="py-3 px-3 text-right">Reg. / Eval.</th>
                <th className="py-3 px-3 text-right">Prom. %</th>
                <th className="py-3 px-3 text-right">Prom. Pts</th>
                <th className="py-3 px-3 text-right">Aprob.</th>
                <th className="py-3 px-4">Eje a reforzar</th>
                <th className="py-3 px-4 text-right">Filtro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E7E4] dark:divide-[#1E3142] text-xs">
              {cohortComparison.map((row) => (
                <tr
                  key={row.cohortId}
                  className={
                    selectedCohortId === row.cohortId
                      ? 'bg-[#F4F9F2] dark:bg-[#132C1B]/60'
                      : 'hover:bg-[#F7F8F7]/70 dark:hover:bg-[#152636]/60'
                  }
                >
                  <td className="py-3.5 px-5">
                    <p className="font-mono font-bold text-[#0B2538] dark:text-[#F1F5F9] tabular-nums">
                      {row.code}
                    </p>
                    <p className="text-[#4B5D6B] dark:text-[#94A8B8] truncate max-w-[230px]">
                      {row.program}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 text-[#3E5160] dark:text-[#CBD5E1] whitespace-nowrap">
                    {row.schedule}
                  </td>
                  <td className="py-3.5 px-3">
                    <button
                      type="button"
                      disabled={togglingCohortId === row.cohortId}
                      onClick={() => handleToggleCohortStatus(row.cohortId, row.status)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        row.status === 'Activa'
                          ? 'bg-[#E4F2DD] dark:bg-[#15311E] text-[#1E5C00] dark:text-[#6EE748]'
                          : 'bg-[#E2E7E4] dark:bg-[#1E3142] text-[#4B5D6B] dark:text-[#94A8B8]'
                      }`}
                      title="Haz clic para cambiar entre Activa y Finalizada"
                    >
                      {row.status}
                    </button>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#0B2538] dark:text-[#F1F5F9]">
                    {row.registeredApprentices} / {row.evaluatedApprentices}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold tabular-nums text-[#0B2538] dark:text-[#F1F5F9]">
                    {row.averagePercentage}%
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#287A00] dark:text-[#4ADE80]">
                    {row.averagePoints}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#0B2538] dark:text-[#F1F5F9]">
                    {row.passRate}%
                  </td>
                  <td className="py-3.5 px-4 text-[#3E5160] dark:text-[#CBD5E1] max-w-[200px] truncate">
                    {row.weakestAxisLabel}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectCohort(
                          selectedCohortId === row.cohortId ? 'all' : row.cohortId
                        )
                      }
                      className="text-xs font-semibold text-[#287A00] dark:text-[#4ADE80] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      {selectedCohortId === row.cohortId ? 'Ver todas' : 'Enfocar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Institutional Multimedia Manager */}
      <form
        onSubmit={handleSaveMedia}
        className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-4">
          <div className="flex items-start gap-3">
            <Video className="w-5 h-5 text-[#287A00] dark:text-[#4ADE80] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                Gestor de Videos Institucionales SENA (YouTube)
              </h2>
              <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                Configura los enlaces de YouTube del Himno del SENA y la Presentación Institucional
                que verán tus aprendices en el Laboratorio de Identidad.
              </p>
            </div>
          </div>
          <button
            type="submit"
            disabled={savingMedia}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] disabled:opacity-50 rounded-lg cursor-pointer whitespace-nowrap shrink-0 self-start"
          >
            {savingMedia ? 'Guardando enlaces...' : 'Guardar videos institucionales'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-4 rounded-xl bg-[#F7F8F7] dark:bg-[#0D1822] border border-[#E2E7E4] dark:border-[#1E3142] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                1. Video del Himno del SENA
              </p>
              <span className="text-[11px] font-mono text-[#287A00] dark:text-[#4ADE80]">
                {mediaSettings?.anthem.videoId
                  ? `ID activo: ${mediaSettings.anthem.videoId}`
                  : 'Sin enlace'}
              </span>
            </div>
            <input
              type="text"
              value={anthemTitle}
              onChange={(e) => setAnthemTitle(e.target.value)}
              placeholder="Título del video del Himno"
              className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#101E2B] text-xs text-[#0B2538] dark:text-[#F1F5F9]"
            />
            <input
              type="url"
              value={anthemUrl}
              onChange={(e) => setAnthemUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#101E2B] text-xs font-mono text-[#0B2538] dark:text-[#F1F5F9]"
            />
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8F7] dark:bg-[#0D1822] border border-[#E2E7E4] dark:border-[#1E3142] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                2. Video de Presentación Institucional SENA
              </p>
              <span className="text-[11px] font-mono text-[#4B5D6B] dark:text-[#94A8B8]">
                {mediaSettings?.institutional.videoId
                  ? `ID activo: ${mediaSettings.institutional.videoId}`
                  : 'Pendiente de URL'}
              </span>
            </div>
            <input
              type="text"
              value={institutionalTitle}
              onChange={(e) => setInstitutionalTitle(e.target.value)}
              placeholder="Título de la presentación institucional"
              className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#101E2B] text-xs text-[#0B2538] dark:text-[#F1F5F9]"
            />
            <input
              type="url"
              value={institutionalUrl}
              onChange={(e) => setInstitutionalUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... o https://youtu.be/..."
              className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#101E2B] text-xs font-mono text-[#0B2538] dark:text-[#F1F5F9]"
            />
          </div>
        </div>

        {mediaFeedback && (
          <div
            className={`px-4 py-2.5 rounded-lg text-xs flex items-center gap-2 ${
              mediaFeedback.type === 'ok'
                ? 'bg-[#F2FAF4] dark:bg-[#132C1B] text-[#15803D] dark:text-[#4ADE80]'
                : 'bg-[#FEF2F2] dark:bg-[#2D1518] text-[#B91C1C] dark:text-[#FCA5A5]'
            }`}
          >
            {mediaFeedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{mediaFeedback.text}</span>
          </div>
        )}
      </form>

      {/* Axis Performance & Pedagogical Gap Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0B2538] dark:text-[#F1F5F9]">
              Desempeño por eje temático
            </h2>
            <TrendingUp className="w-4 h-4 text-[#287A00] dark:text-[#4ADE80]" aria-hidden="true" />
          </div>

          <div className="space-y-4">
            {(['identidad', 'derechos_deberes', 'faltas_debido_proceso', 'etapa_tramites'] as AxisId[]).map(
              (axis) => {
                const entry = analytics?.axisAverages?.[axis];
                const pct = entry?.averagePercentage ?? 0;
                const badge = getGapBadgeText(pct);

                return (
                  <div key={axis} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-[#0B2538] dark:text-[#F1F5F9]">
                        {AXIS_LABELS[axis]}
                      </span>
                      <span
                        className={`text-xs font-mono font-semibold tabular-nums ${badge.colorClass}`}
                      >
                        {pct}% · {badge.label}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#E9EEEC] dark:bg-[#152636] rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          pct >= 75
                            ? 'bg-[#15803D] dark:bg-[#4ADE80]'
                            : pct >= 50
                            ? 'bg-[#D97706] dark:bg-[#FBBF24]'
                            : 'bg-[#DC2626] dark:bg-[#F87171]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#0B2538] dark:text-[#F1F5F9]">
              Brechas detectadas para mejorar la inducción
            </h2>
            <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
              Conceptos con mayor tasa de error en la selección actual y acción en vivo sugerida.
            </p>
          </div>

          {!analytics || analytics.topGaps.length === 0 ? (
            <p className="text-sm text-[#4B5D6B] dark:text-[#94A8B8] py-6">
              No se detectan brechas críticas registradas en esta selección todavía.
            </p>
          ) : (
            <div className="divide-y divide-[#E2E7E4] dark:divide-[#1E3142]">
              {analytics.topGaps.map((gap) => (
                <div
                  key={gap.questionId}
                  className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#B45309] dark:text-[#FBBF24]">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span className="font-mono tabular-nums">{gap.errorRate}%</span> de error (
                        <span className="font-mono tabular-nums">
                          {gap.incorrectCount}/{gap.totalAttempts}
                        </span>
                        )
                      </span>
                      <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">
                        ·
                      </span>
                      <span className="text-[#4B5D6B] dark:text-[#94A8B8]">
                        {AXIS_LABELS[gap.axisId]}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                      {gap.topicLabel}
                    </h3>
                    <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                      {gap.pedagogicalTip}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onLaunchLiveForGap(gap.axisId)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1E5C00] dark:text-[#6EE748] bg-[#EEF5EA] dark:bg-[#15311E] hover:bg-[#DFEDD8] dark:hover:bg-[#1D4228] rounded-lg cursor-pointer whitespace-nowrap shrink-0 self-start"
                  >
                    <Radio className="w-3.5 h-3.5" />
                    Sensibilizar en vivo
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabbed Evaluations & Registered Apprentices Table */}
      <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-[#E2E7E4] dark:border-[#1E3142] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex p-1 bg-[#E9EEEC] dark:bg-[#152636] rounded-lg">
              <button
                type="button"
                onClick={() => setRecordsTab('evaluations')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                  recordsTab === 'evaluations'
                    ? 'bg-white dark:bg-[#0B2538] text-[#0B2538] dark:text-white shadow-xs'
                    : 'text-[#4B5D6B] dark:text-[#94A8B8]'
                }`}
              >
                Evaluaciones ({filteredEvaluations.length})
              </button>
              <button
                type="button"
                onClick={() => setRecordsTab('apprentices')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                  recordsTab === 'apprentices'
                    ? 'bg-white dark:bg-[#0B2538] text-[#0B2538] dark:text-white shadow-xs'
                    : 'text-[#4B5D6B] dark:text-[#94A8B8]'
                }`}
              >
                Aprendices registrados ({filteredApprentices.length})
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#4B5D6B] dark:text-[#94A8B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar nombre, documento o correo..."
                className="h-9 pl-9 pr-3 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-xs text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B] w-64 focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
              />
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredEvaluations.length === 0}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#172838] hover:bg-[#E2E7E4] dark:hover:bg-[#20364A] disabled:opacity-40 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Descargar CSV
            </button>
          </div>
        </div>

        {recordsTab === 'evaluations' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E7E4] dark:border-[#1E3142] bg-[#F7F8F7] dark:bg-[#152636] text-xs font-semibold text-[#4B5D6B] dark:text-[#94A8B8]">
                  <th className="py-3 px-5">Aprendiz</th>
                  <th className="py-3 px-4">Ficha</th>
                  <th className="py-3 px-4">Nivel y Gamificación</th>
                  <th className="py-3 px-4 text-right">%</th>
                  <th className="py-3 px-3 text-right">Ident.</th>
                  <th className="py-3 px-3 text-right">Der.</th>
                  <th className="py-3 px-3 text-right">Proc.</th>
                  <th className="py-3 px-3 text-right">Trám.</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E7E4] dark:divide-[#1E3142] text-sm">
                {filteredEvaluations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={10}
                      className="py-10 text-center text-sm text-[#4B5D6B] dark:text-[#94A8B8]"
                    >
                      No hay evaluaciones que coincidan con el filtro seleccionado.
                    </td>
                  </tr>
                ) : (
                  filteredEvaluations.map((ev) => {
                    const cohort = cohortLookup.get(ev.cohortId);
                    const st = getGapBadgeText(ev.percentage);
                    return (
                      <tr key={ev.id} className="hover:bg-[#F7F8F7]/70 dark:hover:bg-[#152636]/60">
                        <td className="py-3.5 px-5">
                          <p className="font-semibold text-[#0B2538] dark:text-[#F1F5F9]">
                            {ev.apprenticeName}
                          </p>
                          <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] font-mono tabular-nums">
                            Doc. {ev.documentNumber || ev.documentMasked} · Intento #{ev.attemptNumber}
                          </p>
                          {ev.email && (
                            <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">{ev.email}</p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#334654] dark:text-[#CBD5E1] tabular-nums">
                          {cohort?.code || ev.cohortId}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          <p className="font-semibold text-[#0B2538] dark:text-[#F1F5F9]">
                            {ev.levelTitle}
                          </p>
                          <p className="font-mono tabular-nums text-[#287A00] dark:text-[#4ADE80]">
                            {ev.gamificationPoints} pts · Racha x{ev.maxStreak} ·{' '}
                            {ev.earnedBadges.length} insig.
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-[#0B2538] dark:text-[#F1F5F9] tabular-nums">
                          {ev.percentage}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-xs text-[#3E5160] dark:text-[#CBD5E1] tabular-nums">
                          {ev.axisBreakdown.identidad.percentage}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-xs text-[#3E5160] dark:text-[#CBD5E1] tabular-nums">
                          {ev.axisBreakdown.derechos_deberes.percentage}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-xs text-[#3E5160] dark:text-[#CBD5E1] tabular-nums">
                          {ev.axisBreakdown.faltas_debido_proceso.percentage}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-xs text-[#3E5160] dark:text-[#CBD5E1] tabular-nums">
                          {ev.axisBreakdown.etapa_tramites.percentage}%
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`text-xs font-semibold whitespace-nowrap ${st.colorClass}`}>
                            {st.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteEval(ev.id)}
                            aria-label={`Eliminar evaluación de ${ev.apprenticeName}`}
                            className="p-1.5 text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#B91C1C] dark:hover:text-[#F87171] rounded-md cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E7E4] dark:border-[#1E3142] bg-[#F7F8F7] dark:bg-[#152636] text-xs font-semibold text-[#4B5D6B] dark:text-[#94A8B8]">
                  <th className="py-3 px-5">Aprendiz y Documento</th>
                  <th className="py-3 px-4">Correo electrónico</th>
                  <th className="py-3 px-4">Ficha</th>
                  <th className="py-3 px-4 text-right">Intentos</th>
                  <th className="py-3 px-4 text-right">Mejor %</th>
                  <th className="py-3 px-4 text-right">Mejor Puntaje</th>
                  <th className="py-3 px-4 text-right">Registro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E7E4] dark:divide-[#1E3142] text-sm">
                {filteredApprentices.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-sm text-[#4B5D6B] dark:text-[#94A8B8]"
                    >
                      No hay aprendices registrados en esta selección.
                    </td>
                  </tr>
                ) : (
                  filteredApprentices.map((ap) => {
                    const cohort = cohortLookup.get(ap.cohortId);
                    return (
                      <tr key={ap.id} className="hover:bg-[#F7F8F7]/70 dark:hover:bg-[#152636]/60">
                        <td className="py-3.5 px-5">
                          <p className="font-semibold text-[#0B2538] dark:text-[#F1F5F9]">
                            {ap.fullName}
                          </p>
                          <p className="text-xs font-mono text-[#4B5D6B] dark:text-[#94A8B8] tabular-nums">
                            Doc. {ap.documentNumber}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#3E5160] dark:text-[#CBD5E1]">
                          {ap.email}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#334654] dark:text-[#CBD5E1] tabular-nums">
                          {cohort?.code || ap.cohortId}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-[#0B2538] dark:text-[#F1F5F9]">
                          {ap.attemptsCount ?? 0}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-[#0B2538] dark:text-[#F1F5F9]">
                          {ap.bestPercentage ?? 0}%
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-[#287A00] dark:text-[#4ADE80]">
                          {ap.bestPoints ?? 0} pts
                        </td>
                        <td className="py-3.5 px-4 text-right text-xs text-[#4B5D6B] dark:text-[#94A8B8] tabular-nums">
                          {new Date(ap.createdAt).toLocaleDateString('es-CO')}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
