import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  GripHorizontal,
  Maximize,
  Maximize2,
  Minimize,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

export const TUTORIAL_VIDEO_SRC = '/assets/aistudio/2026__11_35_a.m._ea52b1cd.mp4';

interface FloatingTutorialPlayerProps {
  isOpen: boolean;
  mode: 'expanded' | 'compact';
  onModeChange: (mode: 'expanded' | 'compact') => void;
  onClose: () => void;
  onGoToAccess?: () => void;
}

const PLAYBACK_SPEEDS = [1, 1.25, 1.5, 2, 0.75] as const;

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FloatingTutorialPlayer({
  isOpen,
  mode,
  onModeChange,
  onClose,
  onGoToAccess,
}: FloatingTutorialPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const playbackRate = PLAYBACK_SPEEDS[speedIndex];

  const handleClose = useCallback(() => {
    const video = videoRef.current;
    if (video && !video.paused) {
      video.pause();
    }
    setIsPlaying(false);
    setDragOffset({ x: 0, y: 0 });
    onClose();
  }, [onClose]);

  const togglePlay = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (video.paused || video.ended) {
        if (video.ended) {
          video.currentTime = 0;
        }
        await video.play();
        setHasEnded(false);
      } else {
        video.pause();
      }
    } catch {
      // Ignore browser autoplay interruption
    }
  }, []);

  const seekBy = useCallback(
    (delta: number) => {
      const video = videoRef.current;
      if (!video) return;
      const targetMax = duration || video.duration || 0;
      const next = Math.max(0, Math.min(targetMax, video.currentTime + delta));
      video.currentTime = next;
      setCurrentTime(next);
      setHasEnded(false);
    },
    [duration]
  );

  const handleSeekChange = (value: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = value;
    setCurrentTime(value);
    setHasEnded(false);
  };

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.volume === 0) {
      video.volume = 0.7;
      setVolume(0.7);
    }
  }, [isMuted]);

  const handleVolumeChange = (nextVal: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = nextVal;
    video.muted = nextVal === 0;
    setVolume(nextVal);
    setIsMuted(nextVal === 0);
  };

  const cyclePlaybackRate = () => {
    const nextIndex = (speedIndex + 1) % PLAYBACK_SPEEDS.length;
    setSpeedIndex(nextIndex);
    if (videoRef.current) {
      videoRef.current.playbackRate = PLAYBACK_SPEEDS[nextIndex];
    }
  };

  const toggleFullscreen = useCallback(async () => {
    const container = playerContainerRef.current;
    const video = videoRef.current;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (container && container.requestFullscreen) {
        await container.requestFullscreen();
      } else if (video && video.requestFullscreen) {
        await video.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen denial
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        if (tag === 'input' && (target as HTMLInputElement).type === 'range') {
          // allow range arrow keys naturally
          return;
        }
        return;
      }

      if (e.key === 'Escape' && mode === 'expanded' && !document.fullscreenElement) {
        e.preventDefault();
        handleClose();
      } else if ((e.key === ' ' || e.key.toLowerCase() === 'k') && mode === 'expanded') {
        e.preventDefault();
        void togglePlay();
      } else if (e.key.toLowerCase() === 'm' && mode === 'expanded') {
        e.preventDefault();
        toggleMute();
      } else if (e.key.toLowerCase() === 'f' && mode === 'expanded') {
        e.preventDefault();
        void toggleFullscreen();
      } else if (e.key === 'ArrowLeft' && mode === 'expanded') {
        e.preventDefault();
        seekBy(-5);
      } else if (e.key === 'ArrowRight' && mode === 'expanded') {
        e.preventDefault();
        seekBy(5);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, mode, handleClose, togglePlay, toggleMute, toggleFullscreen, seekBy]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.dragging) return;
      const dx = e.clientX - dragStateRef.current.startX;
      const dy = e.clientY - dragStateRef.current.startY;
      setDragOffset({
        x: Math.max(-window.innerWidth + 280, Math.min(20, dragStateRef.current.originX + dx)),
        y: Math.max(-window.innerHeight + 220, Math.min(20, dragStateRef.current.originY + dy)),
      });
    };
    const onPointerUp = () => {
      dragStateRef.current.dragging = false;
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== 'compact') return;
    if ((e.target as HTMLElement).closest('button')) return;
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: dragOffset.x,
      originY: dragOffset.y,
    };
  };

  if (!isOpen) return null;

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      {mode === 'expanded' && (
        <div
          aria-hidden="true"
          onClick={() => onModeChange('compact')}
          className="fixed inset-0 z-50 bg-[#09131C]/70 backdrop-blur-xs transition-opacity"
        />
      )}

      <div
        role={mode === 'expanded' ? 'dialog' : 'region'}
        aria-modal={mode === 'expanded' ? true : undefined}
        aria-label="Manual tutorial en video para aprendices SENA"
        style={
          mode === 'compact'
            ? { transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)` }
            : undefined
        }
        className={
          mode === 'expanded'
            ? 'fixed z-50 inset-0 m-auto w-[calc(100%-2rem)] max-w-4xl h-fit max-h-[92vh] flex flex-col bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl shadow-2xl overflow-hidden'
            : 'fixed z-50 bottom-4 right-4 sm:bottom-6 sm:right-6 w-[calc(100%-2rem)] max-w-[400px] flex flex-col bg-white dark:bg-[#101E2B] border border-[#287A00] dark:border-[#4ADE80] rounded-2xl shadow-2xl overflow-hidden'
        }
      >
        {/* Floating Window Header */}
        <div
          onPointerDown={handleHeaderPointerDown}
          className={`px-4 py-3 border-b border-[#E2E7E4] dark:border-[#1E3142] bg-[#F7F8F7] dark:bg-[#0D1822] flex items-center justify-between gap-3 ${
            mode === 'compact' ? 'cursor-grab active:cursor-grabbing select-none' : ''
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#E4F2DD] dark:bg-[#132C1B] text-[#287A00] dark:text-[#4ADE80] flex items-center justify-center shrink-0">
              {mode === 'compact' ? (
                <GripHorizontal className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Video className="w-4 h-4" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#0B2538] dark:text-[#F1F5F9] truncate">
                Manual Tutorial · Inducción SENA
              </p>
              {mode === 'expanded' && (
                <p className="text-[11px] text-[#4B5D6B] dark:text-[#94A8B8] truncate">
                  Guía rápida para aprendices antes de ingresar a la plataforma
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {mode === 'expanded' ? (
              <button
                type="button"
                onClick={() => {
                  setDragOffset({ x: 0, y: 0 });
                  onModeChange('compact');
                }}
                title="Minimizar a ventana flotante en esquina"
                aria-label="Minimizar a ventana flotante en esquina"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-white dark:bg-[#172838] hover:bg-[#E5ECE8] dark:hover:bg-[#20364A] border border-[#E2E7E4] dark:border-[#284056] rounded-lg transition-colors cursor-pointer"
              >
                <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Ventana mini</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDragOffset({ x: 0, y: 0 });
                  onModeChange('expanded');
                }}
                title="Ampliar ventana del tutorial"
                aria-label="Ampliar ventana del tutorial"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-white dark:bg-[#172838] hover:bg-[#E5ECE8] dark:hover:bg-[#20364A] border border-[#E2E7E4] dark:border-[#284056] rounded-lg transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ampliar</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleClose}
              title="Cerrar ventana de tutorial"
              aria-label="Cerrar ventana de tutorial"
              className="p-1.5 text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white hover:bg-[#E5ECE8] dark:hover:bg-[#20364A] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Video Stage + Integrated Custom Player Controls */}
        <div
          ref={playerContainerRef}
          className="bg-[#09131C] flex flex-col justify-between overflow-hidden"
        >
          <div className="relative aspect-video bg-black flex items-center justify-center group">
            <video
              ref={videoRef}
              src={TUTORIAL_VIDEO_SRC}
              preload="metadata"
              playsInline
              onClick={() => void togglePlay()}
              onLoadedMetadata={(e) => {
                const vid = e.currentTarget;
                setDuration(vid.duration || 0);
                vid.playbackRate = playbackRate;
                setVideoError(null);
              }}
              onTimeUpdate={(e) => {
                setCurrentTime(e.currentTarget.currentTime);
              }}
              onPlay={() => {
                setIsPlaying(true);
                setHasEnded(false);
              }}
              onPause={() => setIsPlaying(false)}
              onEnded={() => {
                setIsPlaying(false);
                setHasEnded(true);
              }}
              onError={() => {
                setVideoError(
                  'No se pudo cargar el archivo de video tutorial. Verifica la conexión o intenta nuevamente.'
                );
              }}
              className="w-full h-full object-contain cursor-pointer"
            />

            {/* Center Play Overlay when paused or ended */}
            {!videoError && !isPlaying && (
              <button
                type="button"
                onClick={() => void togglePlay()}
                aria-label={hasEnded ? 'Reproducir tutorial de nuevo' : 'Reproducir video tutorial'}
                className="absolute inset-0 flex items-center justify-center bg-black/35 hover:bg-black/45 transition-colors cursor-pointer"
              >
                <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#287A00] hover:bg-[#39A900] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105">
                  <Play className="w-7 h-7 fill-current ml-0.5" aria-hidden="true" />
                </span>
              </button>
            )}

            {videoError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#09131C] text-white space-y-2">
                <Video className="w-8 h-8 text-[#4ADE80]" aria-hidden="true" />
                <p className="text-sm font-semibold">{videoError}</p>
              </div>
            )}
          </div>

          {/* Custom Video Controls Bar */}
          <div className="bg-[#0B1722] border-t border-[#1E3142] px-3.5 py-2.5 space-y-2 text-white">
            {/* Timeline Scrubber */}
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[11px] text-[#CBD5E1] tabular-nums shrink-0">
                {formatTime(currentTime)}
              </span>

              <div className="relative flex-1 flex items-center">
                <div className="w-full h-1.5 bg-[#1E3142] rounded-full overflow-hidden pointer-events-none">
                  <div
                    className="h-full bg-[#39A900] transition-[width] duration-100"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={duration || 0}
                  step={0.1}
                  value={Math.min(currentTime, duration || 0)}
                  onChange={(e) => handleSeekChange(Number(e.target.value))}
                  aria-label="Progreso del video"
                  className="absolute inset-0 w-full h-4 opacity-0 cursor-pointer"
                />
              </div>

              <span className="font-mono text-[11px] text-[#94A8B8] tabular-nums shrink-0">
                {formatTime(duration)}
              </span>
            </div>

            {/* Control Buttons Row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void togglePlay()}
                  aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
                  title={isPlaying ? 'Pausar (Espacio)' : 'Reproducir (Espacio)'}
                  className="p-1.5 rounded-lg bg-[#287A00] hover:bg-[#39A900] text-white transition-colors cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => seekBy(-10)}
                  aria-label="Retroceder 10 segundos"
                  title="Retroceder 10 segundos"
                  className="inline-flex items-center gap-0.5 px-2 py-1.5 rounded-lg text-xs font-mono text-[#CBD5E1] hover:text-white hover:bg-[#172838] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>10</span>
                </button>

                <button
                  type="button"
                  onClick={() => seekBy(10)}
                  aria-label="Adelantar 10 segundos"
                  title="Adelantar 10 segundos"
                  className="inline-flex items-center gap-0.5 px-2 py-1.5 rounded-lg text-xs font-mono text-[#CBD5E1] hover:text-white hover:bg-[#172838] transition-colors cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>10</span>
                </button>

                {/* Volume Control */}
                <div className="flex items-center gap-1.5 pl-1">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                    title={isMuted ? 'Activar sonido (M)' : 'Silenciar (M)'}
                    className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#172838] transition-colors cursor-pointer"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>

                  {mode === 'expanded' && (
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={isMuted ? 0 : volume}
                      onChange={(e) => handleVolumeChange(Number(e.target.value))}
                      aria-label="Volumen"
                      className="w-16 sm:w-20 accent-[#39A900] cursor-pointer"
                    />
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={cyclePlaybackRate}
                  aria-label={`Velocidad de reproducción ${playbackRate}x`}
                  title="Cambiar velocidad de reproducción"
                  className="px-2 py-1 rounded-lg font-mono text-[11px] font-semibold text-[#CBD5E1] hover:text-white bg-[#152636] hover:bg-[#1E3142] transition-colors cursor-pointer tabular-nums"
                >
                  {playbackRate}x
                </button>

                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
                  title={isFullscreen ? 'Salir de pantalla completa (F)' : 'Pantalla completa (F)'}
                  className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#172838] transition-colors cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Maximize className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Guidance Strip */}
        {mode === 'expanded' ? (
          <div className="px-5 py-3.5 bg-white dark:bg-[#101E2B] border-t border-[#E2E7E4] dark:border-[#1E3142] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] leading-relaxed">
              ¿Quieres llenar tus datos mientras ves el video? Usa{' '}
              <strong className="text-[#0B2538] dark:text-[#F1F5F9]">Ventana mini</strong> para
              mantenerlo flotando en la esquina.
            </p>
            {onGoToAccess && (
              <button
                type="button"
                onClick={() => {
                  onModeChange('compact');
                  onGoToAccess();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
              >
                Ir a validar mi ficha
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        ) : (
          <div className="px-3.5 py-2 bg-[#F7F8F7] dark:bg-[#0D1822] border-t border-[#E2E7E4] dark:border-[#1E3142] flex items-center justify-between gap-2 text-[11px] text-[#4B5D6B] dark:text-[#94A8B8]">
            <span>Arrastra desde la barra superior para mover</span>
            {onGoToAccess && (
              <button
                type="button"
                onClick={onGoToAccess}
                className="font-semibold text-[#287A00] dark:text-[#4ADE80] hover:underline cursor-pointer whitespace-nowrap"
              >
                Ir al formulario
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
