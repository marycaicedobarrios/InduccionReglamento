import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Film,
  HeartHandshake,
  History,
  Landmark,
  Video,
} from 'lucide-react';
import {
  SENA_ANTHEM_BLOCKS,
  SENA_HISTORY_MILESTONES,
  SENA_INSTITUTIONAL_PROFILE,
  SENA_VALUES,
  SHIELD_SECTORS,
} from '../data/senaContent';
import type { AppSection, MediaSettings } from '../types';
import { SenaLogo } from './SenaLogo';

type IdentityTab = 'escudo' | 'bandera' | 'himno' | 'presentacion' | 'historia' | 'valores';

interface IdentityLabProps {
  mediaSettings: MediaSettings | null;
  onNavigate?: (section: AppSection) => void;
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export function IdentityLab({ mediaSettings, onNavigate }: IdentityLabProps) {
  const [activeTab, setActiveTab] = useState<IdentityTab>('escudo');
  const [selectedSectorId, setSelectedSectorId] = useState<'industria' | 'comercio' | 'primario'>(
    'industria'
  );
  const [expandedAnthemId, setExpandedAnthemId] = useState<string>('coro');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const selectedSector =
    SHIELD_SECTORS.find((s) => s.id === selectedSectorId) || SHIELD_SECTORS[0];

  const anthemVideo = mediaSettings?.anthem;
  const anthemVideoId =
    anthemVideo?.videoId && YOUTUBE_ID_REGEX.test(anthemVideo.videoId)
      ? anthemVideo.videoId
      : 'KD5wULG4PcY';

  const institutionalVideo = mediaSettings?.institutional;
  const institutionalVideoId =
    institutionalVideo?.videoId && YOUTUBE_ID_REGEX.test(institutionalVideo.videoId)
      ? institutionalVideo.videoId
      : '';

  const tabs: { id: IdentityTab; label: string }[] = [
    { id: 'escudo', label: 'Escudo y Sectores' },
    { id: 'bandera', label: 'Bandera y Logosímbolo' },
    { id: 'himno', label: 'Himno del SENA' },
    { id: 'presentacion', label: 'Presentación Institucional' },
    { id: 'historia', label: 'Historia' },
    { id: 'valores', label: 'Principios y Valores' },
  ];

  return (
    <div className="space-y-8">
      {/* Header + Segmented Navigation */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#4B5D6B] dark:text-[#94A8B8]">
            Identidad Corporativa Institucional · Formación Profesional Integral
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
            Laboratorio de Identidad SENA
          </h1>
          <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
            Comprende el significado de cada símbolo institucional, entona el himno oficial y conoce
            la misión y visión que orientan tu proyecto formativo.
          </p>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E9EEEC] dark:bg-[#152636] rounded-lg self-start"
          role="tablist"
          aria-label="Secciones de Identidad SENA"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#0B2538] text-[#0B2538] dark:text-white shadow-xs'
                    : 'text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Escudo y Sectores */}
      {activeTab === 'escudo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Interactive Shield Diagram */}
          <div className="lg:col-span-5 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-6">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                Escudo Interactivo del SENA
              </h2>
              <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                Haz clic en cada sector económico para inspeccionar su símbolo y alcance formativo.
              </p>
            </div>

            <div className="flex justify-center py-2 bg-[#F7F8F7] dark:bg-[#0D1822] rounded-xl border border-[#E2E7E4] dark:border-[#1E3142]">
              <svg
                viewBox="0 0 280 310"
                className="w-full max-w-[260px]"
                role="img"
                aria-label="Diagrama interactivo del Escudo del SENA y sus tres sectores"
              >
                <path
                  d="M32 24 H248 V170 C248 236 140 288 140 288 C140 288 32 236 32 170 Z"
                  fill="#F7F8F7"
                  stroke="#0B2538"
                  strokeWidth="4"
                />
                <rect x="34" y="26" width="212" height="36" fill="#0B2538" />
                <text
                  x="140"
                  y="49"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="16"
                  fontWeight="700"
                  letterSpacing="3"
                >
                  SENA
                </text>

                <g
                  onClick={() => setSelectedSectorId('industria')}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedSectorId('industria')}
                >
                  <path
                    d="M36 64 H138 V175 H40 C37 152 36 110 36 64 Z"
                    fill={selectedSectorId === 'industria' ? '#E4F2DD' : '#FFFFFF'}
                    stroke={selectedSectorId === 'industria' ? '#287A00' : '#CBD5E1'}
                    strokeWidth={selectedSectorId === 'industria' ? '2.5' : '1'}
                  />
                  <circle
                    cx="88"
                    cy="118"
                    r="22"
                    fill="none"
                    stroke={selectedSectorId === 'industria' ? '#287A00' : '#4B5D6B'}
                    strokeWidth="6"
                    strokeDasharray="8 5"
                  />
                  <circle
                    cx="88"
                    cy="118"
                    r="9"
                    fill="none"
                    stroke={selectedSectorId === 'industria' ? '#287A00' : '#4B5D6B'}
                    strokeWidth="3"
                  />
                  <text
                    x="88"
                    y="160"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#0B2538"
                  >
                    Piñón
                  </text>
                </g>

                <g
                  onClick={() => setSelectedSectorId('comercio')}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedSectorId('comercio')}
                >
                  <path
                    d="M142 64 H244 C244 110 243 152 240 175 H142 Z"
                    fill={selectedSectorId === 'comercio' ? '#E4F2DD' : '#FFFFFF'}
                    stroke={selectedSectorId === 'comercio' ? '#287A00' : '#CBD5E1'}
                    strokeWidth={selectedSectorId === 'comercio' ? '2.5' : '1'}
                  />
                  <line
                    x1="193"
                    y1="88"
                    x2="193"
                    y2="142"
                    stroke={selectedSectorId === 'comercio' ? '#287A00' : '#4B5D6B'}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M174 96 Q193 84 212 96"
                    fill="none"
                    stroke={selectedSectorId === 'comercio' ? '#287A00' : '#4B5D6B'}
                    strokeWidth="2.5"
                  />
                  <path
                    d="M182 104 C205 110, 180 124, 204 132"
                    fill="none"
                    stroke={selectedSectorId === 'comercio' ? '#287A00' : '#4B5D6B'}
                    strokeWidth="2.5"
                  />
                  <path
                    d="M204 104 C180 110, 205 124, 182 132"
                    fill="none"
                    stroke={selectedSectorId === 'comercio' ? '#287A00' : '#4B5D6B'}
                    strokeWidth="2.5"
                  />
                  <text
                    x="193"
                    y="160"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#0B2538"
                  >
                    Caduceo
                  </text>
                </g>

                <g
                  onClick={() => setSelectedSectorId('primario')}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedSectorId('primario')}
                >
                  <path
                    d="M42 179 H238 C224 232 140 281 140 281 C140 281 56 232 42 179 Z"
                    fill={selectedSectorId === 'primario' ? '#E4F2DD' : '#FFFFFF'}
                    stroke={selectedSectorId === 'primario' ? '#287A00' : '#CBD5E1'}
                    strokeWidth={selectedSectorId === 'primario' ? '2.5' : '1'}
                  />
                  <ellipse
                    cx="118"
                    cy="218"
                    rx="11"
                    ry="15"
                    transform="rotate(-18 118 218)"
                    fill="none"
                    stroke={selectedSectorId === 'primario' ? '#287A00' : '#4B5D6B'}
                    strokeWidth="3"
                  />
                  <ellipse
                    cx="142"
                    cy="210"
                    rx="11"
                    ry="15"
                    fill="none"
                    stroke={selectedSectorId === 'primario' ? '#287A00' : '#4B5D6B'}
                    strokeWidth="3"
                  />
                  <ellipse
                    cx="166"
                    cy="218"
                    rx="11"
                    ry="15"
                    transform="rotate(18 166 218)"
                    fill="none"
                    stroke={selectedSectorId === 'primario' ? '#287A00' : '#4B5D6B'}
                    strokeWidth="3"
                  />
                  <text
                    x="140"
                    y="252"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#0B2538"
                  >
                    Granos de Café
                  </text>
                </g>
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {SHIELD_SECTORS.map((sector) => {
                const isSelected = sector.id === selectedSectorId;
                return (
                  <button
                    key={sector.id}
                    type="button"
                    onClick={() => setSelectedSectorId(sector.id)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap truncate ${
                      isSelected
                        ? 'bg-[#0B2538] dark:bg-[#2E8B00] text-white border-[#0B2538] dark:border-[#2E8B00]'
                        : 'bg-[#F7F8F7] dark:bg-[#152636] text-[#334654] dark:text-[#CBD5E1] border-[#E2E7E4] dark:border-[#1E3142] hover:border-[#0B2538] dark:hover:border-[#4ADE80]'
                    }`}
                  >
                    {sector.symbol}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Sector Details + Photo */}
          <div className="lg:col-span-7 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl overflow-hidden">
            <div className="aspect-[16/9] bg-[#0B2538] relative overflow-hidden">
              {!imgErrors[selectedSector.id] ? (
                <img
                  src={selectedSector.imageUrl}
                  alt={selectedSector.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgErrors((prev) => ({ ...prev, [selectedSector.id]: true }))
                  }
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-white bg-gradient-to-br from-[#0B2538] to-[#287A00] p-6">
                  <SenaLogo className="w-12 h-12 mb-2" decorative />
                  <p className="font-semibold">{selectedSector.sectorName}</p>
                </div>
              )}
            </div>

            <div className="p-8 space-y-5">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#287A00] dark:text-[#6EE748]">
                  Elemento del Escudo · {selectedSector.symbol}
                </p>
                <h3 className="text-2xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                  {selectedSector.sectorName}
                </h3>
              </div>

              <p className="text-base text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                {selectedSector.meaning}
              </p>

              <div className="pt-4 border-t border-[#E2E7E4] dark:border-[#1E3142] space-y-1.5">
                <p className="text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]">
                  Programas de formación representativos
                </p>
                <p className="text-sm text-[#4B5D6B] dark:text-[#94A8B8]">
                  {selectedSector.programsExample}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Bandera y Logosímbolo */}
      {activeTab === 'bandera' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-8 space-y-6">
            <div className="border border-[#D5DCE0] dark:border-[#284056] rounded-xl p-8 bg-[#FFFFFF] flex flex-col items-center justify-center min-h-[210px]">
              <div className="flex items-center justify-center">
                {!imgErrors['bandera-escudo'] ? (
                  <img
                    src="https://www.sena.edu.co/assets/escudo-CKAC4aSg.png"
                    alt="Escudo oficial del SENA"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setImgErrors((prev) => ({ ...prev, 'bandera-escudo': true }))
                    }
                    className="w-32 h-36 object-contain"
                  />
                ) : (
                  <div className="w-24 h-28 rounded-b-[48px] border-2 border-[#0B2538] bg-[#F7F8F7] flex flex-col items-center justify-center p-2">
                    <span className="text-xs font-bold tracking-widest text-[#0B2538]">SENA</span>
                    <div className="w-12 h-px bg-[#CBD5E1] my-2" />
                    <span className="text-[10px] text-[#287A00] font-semibold">3 Sectores</span>
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#287A00] dark:text-[#6EE748]">
                Símbolo Patrio e Institucional
              </p>
              <h2 className="text-xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                La Bandera del SENA
              </h2>
              <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                De color blanco, simboliza la paz, la tranquilidad y la libertad que requiere todo
                proceso educativo para formar ciudadanos íntegros. En el centro lleva estampado el
                escudo institucional con los tres sectores productivos del país.
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-8 space-y-6">
            <div className="border border-[#D5DCE0] dark:border-[#1E3142] rounded-xl p-8 bg-[#F7F8F7] dark:bg-[#0D1822] flex items-center justify-center min-h-[210px]">
              <SenaLogo className="w-40 h-40" />
            </div>
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#287A00] dark:text-[#6EE748]">
                Enfoque Pedagógico
              </p>
              <h2 className="text-xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                El Logosímbolo del SENA
              </h2>
              <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                Representa la responsabilidad del aprendiz como protagonista de su propio proceso de
                aprendizaje. Las tres direcciones integran la Formación Profesional Integral:
              </p>
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3 bg-[#F7F8F7] dark:bg-[#152636] rounded-lg border border-[#E2E7E4] dark:border-[#1E3142]">
                  <p className="text-xs font-bold text-[#0B2538] dark:text-[#F1F5F9]">El Ser</p>
                  <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] mt-0.5">
                    Ética y ciudadanía
                  </p>
                </div>
                <div className="p-3 bg-[#F7F8F7] dark:bg-[#152636] rounded-lg border border-[#E2E7E4] dark:border-[#1E3142]">
                  <p className="text-xs font-bold text-[#0B2538] dark:text-[#F1F5F9]">El Saber</p>
                  <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] mt-0.5">
                    Ciencia y fundamento
                  </p>
                </div>
                <div className="p-3 bg-[#F7F8F7] dark:bg-[#152636] rounded-lg border border-[#E2E7E4] dark:border-[#1E3142]">
                  <p className="text-xs font-bold text-[#0B2538] dark:text-[#F1F5F9]">Saber Hacer</p>
                  <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] mt-0.5">
                    Desempeño técnico
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Himno Institucional + Video YouTube */}
      {activeTab === 'himno' && (
        <div className="space-y-8">
          <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-5">
              <div>
                <p className="text-xs font-medium text-[#287A00] dark:text-[#6EE748]">
                  Video Institucional Configurable · Himno Oficial
                </p>
                <h2 className="text-xl font-bold text-[#0B2538] dark:text-[#F1F5F9] mt-0.5">
                  {anthemVideo?.title || 'Himno del SENA (Subtitulado y Lengua de Señas)'}
                </h2>
                <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] mt-1">
                  Letra: Jesús Briceño S. y Luis A. Sarmiento · Música: Daniel Marlez
                </p>
              </div>
              <a
                href={`https://www.youtube.com/watch?v=${anthemVideoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#152636] hover:bg-[#E2E7E4] dark:hover:bg-[#1E3142] rounded-lg whitespace-nowrap shrink-0 self-start"
              >
                Abrir en YouTube
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 aspect-video rounded-xl overflow-hidden bg-[#0B2538] border border-[#E2E7E4] dark:border-[#1E3142]">
                <iframe
                  title={anthemVideo?.title || 'Video oficial del Himno del SENA'}
                  src={`https://www.youtube-nocookie.com/embed/${anthemVideoId}?rel=0`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>

              <div className="lg:col-span-5 space-y-4 bg-[#F7F8F7] dark:bg-[#0D1822] border border-[#E2E7E4] dark:border-[#1E3142] rounded-xl p-5">
                <div className="flex items-center gap-2 text-[#0B2538] dark:text-[#F1F5F9]">
                  <Film className="w-4 h-4 text-[#287A00] dark:text-[#4ADE80]" />
                  <h3 className="text-sm font-bold">Guía de uso en jornada de inducción</h3>
                </div>
                <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                  {anthemVideo?.description ||
                    'Proyecta el Himno del SENA al inicio de la jornada y analiza con el grupo el significado de sus estrofas antes de realizar el diagnóstico.'}
                </p>
                <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] leading-relaxed">
                  Si el instructor requiere usar una versión propia del centro o enlace actualizado,
                  puede reemplazar la URL de YouTube desde el{' '}
                  <strong className="text-[#0B2538] dark:text-[#F1F5F9]">Panel del Instructor</strong>.
                </p>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('instructor')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#287A00] dark:text-[#4ADE80] hover:underline cursor-pointer"
                  >
                    Configurar enlace en Panel Instructor
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-5">
              <div>
                <h2 className="text-lg font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                  Letra y sentido formativo por estrofas
                </h2>
                <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] mt-1">
                  Haz clic en cada bloque mientras escuchan el himno para reflexionar sobre su
                  mensaje ético y productivo.
                </p>
              </div>
              <BookOpen className="w-5 h-5 text-[#287A00] dark:text-[#6EE748] shrink-0" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {SENA_ANTHEM_BLOCKS.map((block) => {
                const isOpen = expandedAnthemId === block.id;
                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => setExpandedAnthemId(block.id)}
                    className={`text-left p-6 rounded-xl border transition-colors cursor-pointer ${
                      isOpen
                        ? 'bg-[#F4F9F2] dark:bg-[#132C1B] border-[#287A00] dark:border-[#4ADE80]'
                        : 'bg-[#F7F8F7] dark:bg-[#152636] border-[#E2E7E4] dark:border-[#1E3142] hover:border-[#0B2538] dark:hover:border-[#4ADE80]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#287A00] dark:text-[#6EE748] mb-3">
                      {block.label}
                    </p>
                    <div className="space-y-1 text-base font-medium text-[#0B2538] dark:text-[#F1F5F9] leading-snug">
                      {block.lyrics.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#DCE5DC] dark:border-[#243B4E]">
                      <p className="text-xs text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                        <strong className="font-semibold text-[#0B2538] dark:text-[#F1F5F9]">
                          Sentido formativo:{' '}
                        </strong>
                        {block.meaning}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Presentación Institucional */}
      {activeTab === 'presentacion' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Institutional Video Embed */}
            <div className="lg:col-span-7 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#287A00] dark:text-[#6EE748]">
                    Multimedia de Inducción · Enlace Configurable
                  </p>
                  <h2 className="text-lg font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                    {institutionalVideo?.title || 'Presentación Institucional SENA'}
                  </h2>
                </div>
                {institutionalVideoId && (
                  <a
                    href={`https://www.youtube.com/watch?v=${institutionalVideoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#152636] hover:bg-[#E2E7E4] dark:hover:bg-[#1E3142] rounded-lg whitespace-nowrap shrink-0"
                  >
                    YouTube
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {institutionalVideoId ? (
                <div className="aspect-video rounded-xl overflow-hidden bg-[#0B2538] border border-[#E2E7E4] dark:border-[#1E3142]">
                  <iframe
                    title={institutionalVideo?.title || 'Presentación Institucional SENA'}
                    src={`https://www.youtube-nocookie.com/embed/${institutionalVideoId}?rel=0`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="aspect-video rounded-xl bg-[#F7F8F7] dark:bg-[#0D1822] border border-dashed border-[#CBD5E1] dark:border-[#2B4257] flex flex-col items-center justify-center text-center p-8 space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#E4F2DD] dark:bg-[#132C1B] flex items-center justify-center text-[#287A00] dark:text-[#4ADE80]">
                    <Video className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5 max-w-md">
                    <h3 className="text-base font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                      Video institucional pendiente de enlace
                    </h3>
                    <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] leading-relaxed">
                      El instructor puede pegar aquí cualquier video oficial de YouTube (bienvenida
                      de la dirección regional, recorrido del centro o presentación institucional)
                      desde el Gestor Multimedia del Panel del Instructor.
                    </p>
                  </div>
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate('instructor')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      Configurar video en Panel Instructor
                    </button>
                  )}
                </div>
              )}

              <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] leading-relaxed">
                {institutionalVideo?.description ||
                  'Presentación general de la estructura organizacional, servicios de bienestar y oportunidades de desarrollo profesional del SENA.'}
              </p>
            </div>

            {/* Mission, Vision & Pillars */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2.5 text-[#0B2538] dark:text-[#F1F5F9]">
                  <Landmark className="w-5 h-5 text-[#287A00] dark:text-[#4ADE80]" />
                  <h2 className="text-base font-bold">Misión y Visión Institucional</h2>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-[#F7F8F7] dark:bg-[#0D1822] border border-[#E2E7E4] dark:border-[#1E3142] space-y-1">
                    <p className="text-xs font-bold text-[#287A00] dark:text-[#6EE748]">Misión</p>
                    <p className="text-xs text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                      {SENA_INSTITUTIONAL_PROFILE.mission}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F7F8F7] dark:bg-[#0D1822] border border-[#E2E7E4] dark:border-[#1E3142] space-y-1">
                    <p className="text-xs font-bold text-[#287A00] dark:text-[#6EE748]">Visión</p>
                    <p className="text-xs text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                      {SENA_INSTITUTIONAL_PROFILE.vision}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-3">
                <h3 className="text-sm font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                  Pilares de tu formación en el SENA
                </h3>
                <div className="divide-y divide-[#E2E7E4] dark:divide-[#1E3142]">
                  {SENA_INSTITUTIONAL_PROFILE.pillars.map((pillar) => (
                    <div key={pillar.title} className="py-3 first:pt-1 last:pb-1 space-y-1">
                      <p className="text-xs font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                        {pillar.title}
                      </p>
                      <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] leading-relaxed">
                        {pillar.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Historia del SENA */}
      {activeTab === 'historia' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#287A00] dark:text-[#6EE748]">
                  Memoria Institucional · Desde 1957
                </p>
                <h2 className="text-lg font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                  Historia del SENA
                </h2>
              </div>
              <a
                href="https://youtu.be/B3b7T6-h8i4"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#152636] hover:bg-[#E2E7E4] dark:hover:bg-[#1E3142] rounded-lg whitespace-nowrap shrink-0 self-start"
              >
                Abrir en YouTube
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="aspect-video rounded-xl overflow-hidden bg-[#0B2538] border border-[#E2E7E4] dark:border-[#1E3142]">
              <iframe
                title="Historia del SENA"
                src="https://www.youtube-nocookie.com/embed/B3b7T6-h8i4?rel=0"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] leading-relaxed">
              Conoce cómo surgió el Servicio Nacional de Aprendizaje en 1957 y de qué manera ha
              transformado el talento humano y el desarrollo productivo de Colombia.
            </p>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-[#0B2538] dark:text-[#F1F5F9]">
              <History className="w-5 h-5 text-[#287A00] dark:text-[#4ADE80]" />
              <h2 className="text-base font-bold">Hitos clave de nuestra historia</h2>
            </div>

            <div className="divide-y divide-[#E2E7E4] dark:divide-[#1E3142]">
              {SENA_HISTORY_MILESTONES.map((item) => (
                <div key={item.year} className="py-3.5 first:pt-1 last:pb-1 space-y-1">
                  <p className="text-xs font-mono font-bold text-[#287A00] dark:text-[#6EE748] tabular-nums">
                    {item.year}
                  </p>
                  <h3 className="text-sm font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Principios y Valores */}
      {activeTab === 'valores' && (
        <div className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-5">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                Valores del Aprendiz y del Servicio Público SENA
              </h2>
              <p className="text-sm text-[#4B5D6B] dark:text-[#94A8B8]">
                Siete principios éticos que orientan la convivencia en el ambiente de formación y en
                la etapa productiva.
              </p>
            </div>
            <HeartHandshake className="w-5 h-5 text-[#287A00] dark:text-[#6EE748] shrink-0" aria-hidden="true" />
          </div>

          <div className="divide-y divide-[#E2E7E4] dark:divide-[#1E3142]">
            {SENA_VALUES.map((val, idx) => (
              <div
                key={val.name}
                className="py-5 first:pt-1 last:pb-1 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
              >
                <div className="md:col-span-3 flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-[#4B5D6B] dark:text-[#94A8B8] tabular-nums">
                    0{idx + 1}.
                  </span>
                  <h3 className="text-base font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                    {val.name}
                  </h3>
                </div>
                <p className="md:col-span-4 text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                  {val.definition}
                </p>
                <div className="md:col-span-5 flex items-start gap-2.5 text-sm text-[#1E5C00] dark:text-[#B9F6CA] bg-[#F4F9F2] dark:bg-[#132C1B] p-3.5 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#287A00] dark:text-[#4ADE80]" />
                  <span>{val.inAction}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
