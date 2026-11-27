import { useState } from 'react';
import { ArrowRight, BookOpen, CheckSquare, Compass, Radio } from 'lucide-react';
import type { AppSection, ApprenticeSession } from '../types';
import { SenaLogo } from './SenaLogo';

interface HomeOverviewProps {
  onNavigate: (section: AppSection) => void;
  totalCohorts: number;
  totalEvaluations: number;
  apprenticeSession?: ApprenticeSession | null;
}

const PATHWAY_CARDS: {
  index: string;
  section: AppSection;
  title: string;
  subtitle: string;
  description: string;
  actionLabel: string;
  icon: typeof Compass;
}[] = [
  {
    index: '01.',
    section: 'identidad',
    title: 'Laboratorio de Identidad SENA',
    subtitle: 'Símbolos · Himno · Valores',
    description:
      'Explora el Escudo y sus tres sectores económicos, la Bandera, el Logosímbolo y el sentido formativo del Himno institucional.',
    actionLabel: 'Explorar identidad',
    icon: Compass,
  },
  {
    index: '02.',
    section: 'reglamento',
    title: 'Simulador de Casos del Reglamento',
    subtitle: 'Acuerdo 009 de 2024 · Casuística',
    description:
      'Resuelve dilemas reales de taller y plataforma Zajuna para distinguir derechos, deberes, medidas formativas y debido proceso.',
    actionLabel: 'Practicar casos',
    icon: BookOpen,
  },
  {
    index: '03.',
    section: 'evaluacion',
    title: 'Evaluación Diagnóstica por Ficha',
    subtitle: '12 ítems · 4 ejes temáticos',
    description:
      'Mide el nivel de apropiación adquirido, entrega retroalimentación inmediata al aprendiz y alimenta la analítica del instructor.',
    actionLabel: 'Presentar evaluación',
    icon: CheckSquare,
  },
  {
    index: '04.',
    section: 'sala-viva',
    title: 'Sensibilización en Tiempo Real',
    subtitle: 'Sala Viva · Votación y Muro',
    description:
      'Lanza dilemas éticos, termómetros de comprensión y muros de compromisos en vivo conectados al celular de cada aprendiz.',
    actionLabel: 'Entrar a Sala Viva',
    icon: Radio,
  },
];

export function HomeOverview({
  onNavigate,
  totalCohorts,
  totalEvaluations,
  apprenticeSession,
}: HomeOverviewProps) {
  const [heroImageError, setHeroImageError] = useState(false);

  return (
    <div className="space-y-12">
      {/* Split Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-8 md:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2.5">
              <SenaLogo className="w-6 h-6 shrink-0" decorative />
              <p className="text-xs font-medium text-[#4B5D6B] dark:text-[#94A8B8] tracking-wide">
                {apprenticeSession
                  ? `Aprendiz validado · Ficha ${apprenticeSession.cohortCode} · ${apprenticeSession.cohortProgram}`
                  : 'Servicio Nacional de Aprendizaje · Ruta Pedagógica de Inducción'}
              </p>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#0B2538] dark:text-[#F1F5F9] leading-[1.15]">
              {apprenticeSession
                ? `Bienvenido, ${apprenticeSession.fullName}`
                : 'Apropiación viva del Reglamento del Aprendiz y la Identidad SENA'}
            </h1>
            <p className="text-base text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed max-w-2xl">
              {apprenticeSession
                ? `Tu ingreso quedó registrado en la Ficha ${apprenticeSession.cohortCode} (${apprenticeSession.documentMasked}). Recorre los símbolos institucionales, practica casos del Acuerdo 009 de 2024, presenta tu evaluación y participa en la Sala en Vivo.`
                : 'Una herramienta diseñada para instructores y aprendices: transforma la lectura normativa en casos reales de ambiente de formación, evalúa brechas por ficha y facilita jornadas de sensibilización interactiva en tiempo real.'}
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('reglamento')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#287A00] hover:bg-[#1E5C00] dark:bg-[#2E8B00] dark:hover:bg-[#39A900] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39A900]"
              >
                Practicar Reglamento
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('evaluacion')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B2538] dark:text-[#F1F5F9] bg-[#F2F5F3] dark:bg-[#172838] hover:bg-[#E5ECE8] dark:hover:bg-[#20364A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2538]"
              >
                Ir a mi evaluación
              </button>
            </div>

            <div className="pt-5 border-t border-[#E2E7E4] dark:border-[#1E3142] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
              <span className="tabular-nums">
                <strong className="font-semibold text-[#0B2538] dark:text-[#F1F5F9]">
                  {totalCohorts}
                </strong>{' '}
                fichas activas registradas
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                <strong className="font-semibold text-[#0B2538] dark:text-[#F1F5F9]">
                  {totalEvaluations}
                </strong>{' '}
                evaluaciones diagnósticas consolidadas
              </span>
              <span aria-hidden="true">·</span>
              <span>Sincronización en vivo vía WebSocket</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#E2E7E4] dark:border-[#1E3142] min-h-[320px] bg-[#0B2538]">
          {!heroImageError ? (
            <img
              src="/src/assets/images/hero_sena_ambiente_1795551821304.jpg"
              alt="Aprendices e instructor SENA trabajando en ambiente de formación técnico"
              referrerPolicy="no-referrer"
              onError={() => setHeroImageError(true)}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0B2538] to-[#164226] text-white">
              <SenaLogo className="w-12 h-12 mb-3" decorative />
              <p className="text-base font-semibold">Ambiente de Formación SENA</p>
              <p className="text-xs text-white/75 mt-1">Ser, Saber y Saber Hacer</p>
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B2538]/85 via-[#0B2538]/25 to-transparent"
          />
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <p className="text-xs text-white/80">Formación Profesional Integral</p>
            <p className="text-base font-semibold mt-1">
              Del conocimiento normativo a la convivencia práctica en taller y plataforma
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column Pathway Grid */}
      <section aria-labelledby="pathway-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h2 id="pathway-heading" className="text-xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
              Módulos del proceso de inducción
            </h2>
            <p className="text-sm text-[#4B5D6B] dark:text-[#94A8B8] mt-1">
              Secuencia sugerida para sesiones presenciales, híbridas o de trabajo autónomo.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {PATHWAY_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.section}
                type="button"
                onClick={() => onNavigate(card.section)}
                className="group text-left bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] hover:border-[#287A00] dark:hover:border-[#4ADE80] rounded-xl p-6 flex flex-col justify-between gap-6 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39A900]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                    <span className="font-mono font-semibold text-[#0B2538] dark:text-[#E2E8F0]">
                      {card.index}
                    </span>
                    <Icon
                      className="w-4 h-4 text-[#287A00] dark:text-[#4ADE80]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="text-base font-bold text-[#0B2538] dark:text-[#F1F5F9] group-hover:text-[#287A00] dark:group-hover:text-[#6EE748] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">{card.subtitle}</p>
                  <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#EDF1EE] dark:border-[#1E3142] flex items-center justify-between text-sm font-semibold text-[#287A00] dark:text-[#6EE748]">
                  <span>{card.actionLabel}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
