import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  MessageSquarePlus,
  Radio,
  Send,
  Star,
  Users,
} from 'lucide-react';
import { LIVE_SENSIBILIZACION_PROMPTS } from '../data/senaContent';
import type { Cohort, LivePrompt, LiveRoomState, UserRole } from '../types';
import { SenaLogo } from './SenaLogo';

interface LiveSensibilizacionProps {
  cohorts: Cohort[];
  initialJoinCode?: string | null;
  preselectedPromptId?: string | null;
  lockedRole?: UserRole;
  defaultParticipantName?: string;
}

interface SessionSummaryItem {
  code: string;
  title: string;
  cohortCode: string;
  cohortProgram: string;
  instructorName: string;
  participantsCount: number;
  responsesCount: number;
  activePromptTitle: string;
}

export function LiveSensibilizacion({
  cohorts,
  initialJoinCode,
  preselectedPromptId,
  lockedRole,
  defaultParticipantName,
}: LiveSensibilizacionProps) {
  const [entryMode, setEntryMode] = useState<'instructor' | 'apprentice'>(
    lockedRole || (initialJoinCode ? 'apprentice' : 'instructor')
  );
  const [selectedCohortId, setSelectedCohortId] = useState<string>(cohorts[0]?.id || '');
  const [instructorName, setInstructorName] = useState(
    lockedRole === 'instructor' && defaultParticipantName
      ? defaultParticipantName
      : 'Instructor SENA'
  );
  const [sessionTitle, setSessionTitle] = useState(
    'Sensibilización en Convivencia y Reglamento SENA'
  );
  const [joinCode, setJoinCode] = useState(initialJoinCode || 'SENA-101');
  const [apprenticeName, setApprenticeName] = useState(
    lockedRole === 'apprentice' && defaultParticipantName ? defaultParticipantName : ''
  );

  const [activeSessions, setActiveSessions] = useState<SessionSummaryItem[]>([]);
  const [roomState, setRoomState] = useState<LiveRoomState | null>(null);
  const [roleInRoom, setRoleInRoom] = useState<'instructor' | 'apprentice' | null>(null);
  const [connectionState, setConnectionState] = useState<
    'idle' | 'connecting' | 'connected' | 'error'
  >('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [customTitle, setCustomTitle] = useState('');
  const [customQuestion, setCustomQuestion] = useState('');
  const [customMode, setCustomMode] = useState<'poll' | 'wall'>('wall');
  const [customOptionsText, setCustomOptionsText] = useState(
    'Totalmente de acuerdo\nDe acuerdo con matices\nNecesitamos revisarlo en grupo'
  );

  const [wallInput, setWallInput] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const participantIdRef = useRef<string>(
    `usr-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString().slice(-4)}`
  );

  const loadActiveSessions = async () => {
    try {
      const res = await fetch('/api/sessions');
      if (!res.ok) return;
      const data = (await res.json()) as { sessions: SessionSummaryItem[] };
      setActiveSessions(data.sessions || []);
    } catch {
      // ignore transient poll failure
    }
  };

  useEffect(() => {
    loadActiveSessions();
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    if (lockedRole) {
      setEntryMode(lockedRole);
    } else if (initialJoinCode) {
      setEntryMode('apprentice');
    }
    if (initialJoinCode) {
      setJoinCode(initialJoinCode);
    }
  }, [initialJoinCode, lockedRole]);

  const connectToRoom = (
    code: string,
    role: 'instructor' | 'apprentice',
    participantName: string
  ) => {
    if (wsRef.current) {
      wsRef.current.close();
    }

    setConnectionState('connecting');
    setErrorMsg(null);

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnectionState('connected');
      setRoleInRoom(role);
      ws.send(
        JSON.stringify({
          type: 'room:join',
          code: code.trim().toUpperCase(),
          role,
          participantId: participantIdRef.current,
          participantName: participantName.trim(),
        })
      );
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data) as {
          type: string;
          room?: LiveRoomState;
          error?: string;
        };
        if (msg.type === 'room:state' && msg.room) {
          setRoomState(msg.room);
          setErrorMsg(null);
        } else if (msg.type === 'room:error' && msg.error) {
          setErrorMsg(msg.error);
          setConnectionState('error');
        }
      } catch {
        // ignore malformed packet
      }
    };

    ws.onerror = () => {
      setConnectionState('error');
      setErrorMsg('No se pudo conectar en tiempo real con el servidor.');
    };

    ws.onclose = () => {
      setConnectionState((prev) => (prev === 'error' ? 'error' : 'idle'));
    };
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const chosenCohortId = selectedCohortId || cohorts[0]?.id;
    const initialPrompt =
      LIVE_SENSIBILIZACION_PROMPTS.find((p) => p.id === preselectedPromptId) ||
      LIVE_SENSIBILIZACION_PROMPTS[0];

    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cohortId: chosenCohortId,
          instructorName: instructorName.trim() || 'Instructor SENA',
          title: sessionTitle.trim() || 'Sensibilización en Tiempo Real',
          initialPrompt,
        }),
      });
      const data = (await res.json()) as { session?: LiveRoomState; error?: string };
      if (!res.ok || !data.session) {
        throw new Error(data.error || 'Error al crear la sala.');
      }
      setRoomState(data.session);
      connectToRoom(
        data.session.code,
        'instructor',
        instructorName.trim() || 'Instructor SENA'
      );
      loadActiveSessions();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo crear la sala.');
    }
  };

  const handleJoinAsApprentice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim() || !apprenticeName.trim()) {
      setErrorMsg('Ingresa el código de sala y tu nombre completo.');
      return;
    }
    connectToRoom(joinCode.trim().toUpperCase(), 'apprentice', apprenticeName.trim());
  };

  const handleLeaveRoom = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setRoomState(null);
    setRoleInRoom(null);
    setConnectionState('idle');
    loadActiveSessions();
  };

  const sendWs = (payload: Record<string, unknown>) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  };

  const handleLaunchCustomPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() || !customQuestion.trim()) return;
    const options =
      customMode === 'poll'
        ? customOptionsText
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean)
            .slice(0, 5)
            .map((label, idx) => ({ id: `custom-${idx + 1}`, label }))
        : undefined;

    const prompt: LivePrompt = {
      id: `custom-${Date.now()}`,
      mode: customMode,
      category: 'Dinámica en Vivo · Instructor',
      title: customTitle.trim(),
      scenario: 'Planteamiento abierto en tiempo real para la ficha.',
      guidingQuestion: customQuestion.trim(),
      options,
      normativeReference: 'Sensibilización directa en ambiente de formación',
    };

    sendWs({ type: 'instructor:set_prompt', prompt });
    setCustomTitle('');
    setCustomQuestion('');
  };

  const currentPromptResponses = useMemo(() => {
    if (!roomState) return [];
    return roomState.responses.filter((r) => r.promptId === roomState.activePrompt.id);
  }, [roomState]);

  const myCurrentResponse = useMemo(() => {
    return currentPromptResponses.find((r) => r.participantId === participantIdRef.current);
  }, [currentPromptResponses]);

  const connectedApprentices = useMemo(() => {
    if (!roomState) return [];
    return roomState.participants.filter((p) => p.role === 'apprentice');
  }, [roomState]);

  const handleCopyShareLink = async () => {
    if (!roomState) return;
    const url = `${window.location.origin}/?sala=${roomState.code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  // --- Lobby View ---
  if (!roomState) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#4B5D6B] dark:text-[#94A8B8]">
              Sincronización Multi-dispositivo · Tiempo Real
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
              Sala Viva de Sensibilización
            </h1>
            <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
              Espacio en vivo para proyectar dilemas del Reglamento, termómetros de apropiación y
              muros de compromisos mientras los aprendices responden desde sus dispositivos.
            </p>
          </div>

          {!lockedRole && (
            <div className="inline-flex items-center gap-1 p-1 bg-[#E9EEEC] dark:bg-[#152636] rounded-lg self-start">
              <button
                type="button"
                onClick={() => setEntryMode('instructor')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  entryMode === 'instructor'
                    ? 'bg-white dark:bg-[#0B2538] text-[#0B2538] dark:text-white shadow-xs'
                    : 'text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white'
                }`}
              >
                Dirigir como Instructor
              </button>
              <button
                type="button"
                onClick={() => setEntryMode('apprentice')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  entryMode === 'apprentice'
                    ? 'bg-white dark:bg-[#0B2538] text-[#0B2538] dark:text-white shadow-xs'
                    : 'text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white'
                }`}
              >
                Unirme como Aprendiz
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Primary Entry Card */}
          <div className="lg:col-span-7 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-8">
            {entryMode === 'instructor' ? (
              <form onSubmit={handleCreateSession} className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                    Abrir nueva sala de sensibilización
                  </h2>
                  <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                    Se generará un código único y un enlace directo para compartir con tu ficha.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="live-cohort"
                      className="block text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]"
                    >
                      Ficha asociada
                    </label>
                    <select
                      id="live-cohort"
                      value={selectedCohortId || cohorts[0]?.id || ''}
                      onChange={(e) => setSelectedCohortId(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
                    >
                      {cohorts.map((c) => (
                        <option key={c.id} value={c.id}>
                          Ficha {c.code} · {c.program}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="live-inst"
                        className="block text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]"
                      >
                        Nombre del instructor
                      </label>
                      <input
                        id="live-inst"
                        type="text"
                        value={instructorName}
                        onChange={(e) => setInstructorName(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="live-title"
                        className="block text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]"
                      >
                        Título de la jornada
                      </label>
                      <input
                        id="live-title"
                        type="text"
                        value={sessionTitle}
                        onChange={(e) => setSessionTitle(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
                      />
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-sm text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#2D1518] border border-[#FECACA] dark:border-[#7F1D1D] rounded-lg px-4 py-2.5">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Radio className="w-4 h-4" />
                  Crear y proyectar Sala en Vivo
                </button>
              </form>
            ) : (
              <form onSubmit={handleJoinAsApprentice} className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                    Ingresar como aprendiz a una sala activa
                  </h2>
                  <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                    Escribe el código proyectado por tu instructor (por ejemplo, SENA-101).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="join-code"
                      className="block text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]"
                    >
                      Código de sala
                    </label>
                    <input
                      id="join-code"
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="SENA-101"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] font-mono text-sm uppercase text-[#0B2538] dark:text-[#F1F5F9] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="join-name"
                      className="block text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]"
                    >
                      Tu nombre completo
                    </label>
                    <input
                      id="join-name"
                      type="text"
                      value={apprenticeName}
                      onChange={(e) => setApprenticeName(e.target.value)}
                      placeholder="Ej. Camilo Andrés Mejía"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-sm text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#2D1518] border border-[#FECACA] dark:border-[#7F1D1D] rounded-lg px-4 py-2.5">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0B2538] dark:bg-[#1D4B6E] hover:bg-[#163750] dark:hover:bg-[#245C87] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Conectar a la sala en vivo
                </button>
              </form>
            )}
          </div>

          {/* Active Rooms Directory */}
          <div className="lg:col-span-5 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                Salas abiertas en este servidor
              </h2>
              <button
                type="button"
                onClick={loadActiveSessions}
                className="text-xs font-semibold text-[#287A00] dark:text-[#6EE748] hover:underline cursor-pointer"
              >
                Actualizar
              </button>
            </div>

            {activeSessions.length === 0 ? (
              <p className="text-sm text-[#4B5D6B] dark:text-[#94A8B8] py-4">
                No hay salas activas en este momento. Crea una desde el panel izquierdo.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E7E4] dark:divide-[#1E3142]">
                {activeSessions.map((s) => (
                  <div key={s.code} className="py-4 first:pt-1 last:pb-1 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                        {s.code}
                      </span>
                      <span className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] tabular-nums">
                        Ficha {s.cohortCode} · {s.participantsCount} conectados
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[#334654] dark:text-[#CBD5E1]">
                      {s.title}
                    </p>
                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => connectToRoom(s.code, 'instructor', instructorName)}
                        className="text-xs font-semibold text-[#287A00] dark:text-[#6EE748] hover:underline cursor-pointer"
                      >
                        Retomar como Instructor
                      </button>
                      <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">
                        ·
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEntryMode('apprentice');
                          setJoinCode(s.code);
                        }}
                        className="text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] hover:underline cursor-pointer"
                      >
                        Usar código como Aprendiz
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- Active Room View ---
  const prompt = roomState.activePrompt;

  return (
    <div className="space-y-6">
      {/* Live Room Header Bar */}
      <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <SenaLogo className="w-10 h-10 shrink-0 mt-0.5" decorative />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#15803D] dark:text-[#4ADE80]">
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full ${
                    connectionState === 'connected'
                      ? 'bg-[#15803D] dark:bg-[#4ADE80]'
                      : 'bg-[#B45309] dark:bg-[#FBBF24]'
                  }`}
                />
                {connectionState === 'connected' ? 'Conectado en tiempo real' : 'Reconectando...'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Ficha {roomState.cohortCode} · {roomState.cohortProgram}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                {connectedApprentices.length} aprendices en sala
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
              {roomState.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="px-4 py-2 bg-[#F7F8F7] dark:bg-[#152636] border border-[#E2E7E4] dark:border-[#1E3142] rounded-lg">
            <span className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] mr-2">Código de sala</span>
            <span className="font-mono text-base font-bold text-[#0B2538] dark:text-[#F1F5F9]">
              {roomState.code}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#172838] hover:bg-[#E2E7E4] dark:hover:bg-[#20364A] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedLink ? (
              <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedLink ? 'Enlace copiado' : 'Copiar enlace aprendiz'}
          </button>

          <button
            type="button"
            onClick={handleLeaveRoom}
            className="px-3.5 py-2.5 text-xs font-semibold text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white border border-[#E2E7E4] dark:border-[#1E3142] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            Salir de sala
          </button>
        </div>
      </div>

      {/* Role-specific Grid */}
      {roleInRoom === 'instructor' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Dynamic Selector + Custom Prompt */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                  Banco de dinámicas en vivo
                </h2>
                <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                  Haz clic en cualquier dinámica para proyectarla al instante en el dispositivo de
                  los aprendices.
                </p>
              </div>

              <div className="space-y-2">
                {LIVE_SENSIBILIZACION_PROMPTS.map((item) => {
                  const active = item.id === prompt.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => sendWs({ type: 'instructor:set_prompt', prompt: item })}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F4F9F2] dark:bg-[#132C1B] border-[#287A00] dark:border-[#4ADE80]'
                          : 'bg-[#F7F8F7] dark:bg-[#152636] border-[#E2E7E4] dark:border-[#1E3142] hover:border-[#0B2538] dark:hover:border-[#4ADE80]'
                      }`}
                    >
                      <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">{item.category}</p>
                      <p
                        className={`text-sm font-semibold mt-0.5 ${
                          active
                            ? 'text-[#1E5C00] dark:text-[#6EE748]'
                            : 'text-[#0B2538] dark:text-[#F1F5F9]'
                        }`}
                      >
                        {item.title}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Live Question Launcher */}
            <form
              onSubmit={handleLaunchCustomPrompt}
              className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-[#0B2538] dark:text-[#F1F5F9]">
                <MessageSquarePlus className="w-4 h-4 text-[#287A00] dark:text-[#4ADE80]" />
                <h3 className="text-sm font-bold">Lanzar pregunta improvisada</h3>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#E9EEEC] dark:bg-[#152636] rounded-lg">
                <button
                  type="button"
                  onClick={() => setCustomMode('wall')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    customMode === 'wall'
                      ? 'bg-white dark:bg-[#0B2538] text-[#0B2538] dark:text-white'
                      : 'text-[#4B5D6B] dark:text-[#94A8B8]'
                  }`}
                >
                  Muro abierto
                </button>
                <button
                  type="button"
                  onClick={() => setCustomMode('poll')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    customMode === 'poll'
                      ? 'bg-white dark:bg-[#0B2538] text-[#0B2538] dark:text-white'
                      : 'text-[#4B5D6B] dark:text-[#94A8B8]'
                  }`}
                >
                  Votación rápida
                </button>
              </div>

              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Título breve del tema"
                className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B]"
              />
              <textarea
                rows={2}
                value={customQuestion}
                onChange={(e) => setCustomQuestion(e.target.value)}
                placeholder="Pregunta orientadora para la ficha..."
                className="w-full p-3 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B]"
              />
              {customMode === 'poll' && (
                <textarea
                  rows={3}
                  value={customOptionsText}
                  onChange={(e) => setCustomOptionsText(e.target.value)}
                  placeholder="Una opción por línea"
                  className="w-full p-3 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-xs text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B]"
                />
              )}
              <button
                type="submit"
                className="w-full py-2.5 text-xs font-semibold text-white bg-[#0B2538] dark:bg-[#1D4B6E] hover:bg-[#163750] dark:hover:bg-[#245C87] rounded-lg cursor-pointer"
              >
                Proyectar ahora en sala
              </button>
            </form>
          </div>

          {/* Right: Projected Live Stage */}
          <div className="lg:col-span-7 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-5">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#287A00] dark:text-[#6EE748]">
                  {prompt.category} · {prompt.normativeReference}
                </p>
                <h2 className="text-2xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                  {prompt.title}
                </h2>
              </div>

              {prompt.mode !== 'wall' && (
                <button
                  type="button"
                  onClick={() =>
                    sendWs({ type: 'instructor:toggle_reveal', revealed: !roomState.revealed })
                  }
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0 ${
                    roomState.revealed
                      ? 'bg-[#0B2538] dark:bg-[#1D4B6E] text-white'
                      : 'bg-[#EEF5EA] dark:bg-[#15311E] text-[#1E5C00] dark:text-[#6EE748] hover:bg-[#DFEDD8] dark:hover:bg-[#1D4228]'
                  }`}
                >
                  {roomState.revealed ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      Ocultar resultados a aprendices
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      Mostrar resultados a aprendices
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="p-5 bg-[#F7F8F7] dark:bg-[#152636] border border-[#E2E7E4] dark:border-[#1E3142] rounded-xl space-y-2">
              <p className="text-sm text-[#334654] dark:text-[#CBD5E1] leading-relaxed">
                {prompt.scenario}
              </p>
              <p className="text-sm font-bold text-[#0B2538] dark:text-[#F1F5F9] pt-1">
                {prompt.guidingQuestion}
              </p>
            </div>

            {/* Live Poll / Scale Results */}
            {prompt.mode !== 'wall' && prompt.options && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                  <span>Distribución en tiempo real</span>
                  <span className="font-mono tabular-nums">
                    {currentPromptResponses.length} respuestas recibidas
                  </span>
                </div>

                <div className="space-y-3">
                  {prompt.options.map((opt) => {
                    const count = currentPromptResponses.filter(
                      (r) => r.optionId === opt.id
                    ).length;
                    const pct =
                      currentPromptResponses.length > 0
                        ? Math.round((count / currentPromptResponses.length) * 100)
                        : 0;

                    return (
                      <div key={opt.id} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-4 text-sm">
                          <span className="font-medium text-[#0B2538] dark:text-[#F1F5F9]">
                            {opt.label}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] tabular-nums shrink-0">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-3 bg-[#E9EEEC] dark:bg-[#152636] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#287A00] dark:bg-[#4ADE80] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Live Commitment Wall */}
            {prompt.mode === 'wall' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                  <span>Muro en vivo de la ficha</span>
                  <span className="font-mono tabular-nums">
                    {currentPromptResponses.length} aportes
                  </span>
                </div>

                {currentPromptResponses.length === 0 ? (
                  <p className="text-sm text-[#4B5D6B] dark:text-[#94A8B8] py-8 text-center border border-dashed border-[#CBD5E1] dark:border-[#2B4257] rounded-xl">
                    Esperando aportes de los aprendices desde el código {roomState.code}...
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {currentPromptResponses.map((note) => (
                      <div
                        key={note.id}
                        className={`p-4 rounded-xl border space-y-2.5 ${
                          note.highlighted
                            ? 'bg-[#F4F9F2] dark:bg-[#132C1B] border-[#287A00] dark:border-[#4ADE80]'
                            : 'bg-[#F7F8F7] dark:bg-[#152636] border-[#E2E7E4] dark:border-[#1E3142]'
                        }`}
                      >
                        <p className="text-sm text-[#0B2538] dark:text-[#F1F5F9] leading-relaxed">
                          {note.text}
                        </p>
                        <div className="flex items-center justify-between gap-2 pt-1 text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                          <span className="font-semibold truncate">{note.participantName}</span>
                          <button
                            type="button"
                            onClick={() =>
                              sendWs({ type: 'instructor:highlight_note', noteId: note.id })
                            }
                            className={`inline-flex items-center gap-1 font-semibold cursor-pointer shrink-0 ${
                              note.highlighted
                                ? 'text-[#287A00] dark:text-[#6EE748]'
                                : 'text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5" />
                            {note.highlighted ? 'Destacado' : 'Destacar'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Apprentice Live View */
        <div className="max-w-3xl mx-auto bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-8 space-y-6">
          <div className="space-y-1.5 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-5">
            <p className="text-xs font-medium text-[#287A00] dark:text-[#6EE748]">
              {prompt.category} · {prompt.normativeReference}
            </p>
            <h2 className="text-2xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
              {prompt.title}
            </h2>
          </div>

          <div className="p-5 bg-[#F7F8F7] dark:bg-[#152636] border border-[#E2E7E4] dark:border-[#1E3142] rounded-xl space-y-2">
            <p className="text-sm text-[#334654] dark:text-[#CBD5E1] leading-relaxed">
              {prompt.scenario}
            </p>
            <p className="text-sm font-bold text-[#0B2538] dark:text-[#F1F5F9] pt-1">
              {prompt.guidingQuestion}
            </p>
          </div>

          {prompt.mode !== 'wall' && prompt.options ? (
            <div className="space-y-3">
              {prompt.options.map((opt, idx) => {
                const isSelected = myCurrentResponse?.optionId === opt.id;
                const count = currentPromptResponses.filter((r) => r.optionId === opt.id).length;
                const pct =
                  currentPromptResponses.length > 0
                    ? Math.round((count / currentPromptResponses.length) * 100)
                    : 0;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      sendWs({
                        type: 'apprentice:submit_response',
                        optionId: opt.id,
                        participantId: participantIdRef.current,
                        participantName: apprenticeName,
                      })
                    }
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-2 ${
                      isSelected
                        ? 'border-[#287A00] dark:border-[#4ADE80] bg-[#F4F9F2] dark:bg-[#132C1B]'
                        : 'border-[#E2E7E4] dark:border-[#1E3142] bg-white dark:bg-[#0D1822] hover:border-[#0B2538] dark:hover:border-[#4ADE80]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="font-mono text-xs font-bold text-[#4B5D6B] dark:text-[#94A8B8] mt-0.5">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span className="text-sm font-medium text-[#0B2538] dark:text-[#F1F5F9]">
                          {opt.label}
                        </span>
                      </div>
                      {roomState.revealed && (
                        <span className="font-mono text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] tabular-nums shrink-0">
                          {pct}%
                        </span>
                      )}
                    </div>
                    {roomState.revealed && (
                      <div className="w-full h-1.5 bg-[#E9EEEC] dark:bg-[#152636] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#287A00] dark:bg-[#4ADE80] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </button>
                );
              })}

              {myCurrentResponse && (
                <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] pt-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    Tu respuesta fue enviada en tiempo real.
                    {!roomState.revealed &&
                      ' Espera a que el instructor revele los resultados del grupo.'}
                  </span>
                </div>
              )}
            </div>
          ) : (
            /* Apprentice Commitment Wall */
            <div className="space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!wallInput.trim()) return;
                  sendWs({
                    type: 'apprentice:submit_response',
                    text: wallInput.trim(),
                    participantId: participantIdRef.current,
                    participantName: apprenticeName,
                  });
                  setWallInput('');
                }}
                className="flex flex-col sm:flex-row gap-3"
              >
                <input
                  type="text"
                  value={wallInput}
                  onChange={(e) => setWallInput(e.target.value)}
                  maxLength={240}
                  placeholder="Escribe tu compromiso o reflexión breve..."
                  className="flex-1 h-11 px-4 rounded-lg border border-[#CBD5E1] dark:border-[#2B4257] bg-white dark:bg-[#0D1924] text-sm text-[#0B2538] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#287A00] dark:focus:border-[#4ADE80]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 h-11 text-sm font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Send className="w-4 h-4" />
                  Enviar al muro
                </button>
              </form>

              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#4B5D6B] dark:text-[#94A8B8]">
                  Aportes recientes de la ficha ({currentPromptResponses.length})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentPromptResponses.map((note) => (
                    <div
                      key={note.id}
                      className={`p-4 rounded-xl border space-y-1.5 ${
                        note.highlighted
                          ? 'bg-[#F4F9F2] dark:bg-[#132C1B] border-[#287A00] dark:border-[#4ADE80]'
                          : 'bg-[#F7F8F7] dark:bg-[#152636] border-[#E2E7E4] dark:border-[#1E3142]'
                      }`}
                    >
                      <p className="text-sm text-[#0B2538] dark:text-[#F1F5F9]">{note.text}</p>
                      <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                        {note.participantName}
                        {note.highlighted ? ' · Destacado por instructor' : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
