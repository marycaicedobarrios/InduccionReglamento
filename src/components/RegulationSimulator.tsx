import { useMemo, useState } from 'react';
import { AlertCircle, BookOpen, CheckCircle2, ExternalLink, RotateCcw, Scale } from 'lucide-react';
import {
  AXIS_LABELS,
  CASE_SCENARIOS,
  FAULT_CLASSIFICATION_OPTIONS,
  FAULT_NATURE_OPTIONS,
  REGULATION_GUIDE,
  type FaultClassificationId,
  type FaultNatureId,
} from '../data/senaContent';
import type { AxisId } from '../types';

type RegulationMode = 'casos' | 'guia';

export function RegulationSimulator() {
  const [mode, setMode] = useState<RegulationMode>('casos');
  const [axisFilter, setAxisFilter] = useState<'all' | AxisId>('all');
  const [selectedCaseId, setSelectedCaseId] = useState<string>(CASE_SCENARIOS[0].id);
  const [selectedNatureByCase, setSelectedNatureByCase] = useState<
    Record<string, FaultNatureId>
  >({});
  const [selectedClassByCase, setSelectedClassByCase] = useState<
    Record<string, FaultClassificationId>
  >({});
  const [selectedOptionByCase, setSelectedOptionByCase] = useState<Record<string, string>>({});

  const filteredCases = useMemo(() => {
    if (axisFilter === 'all') return CASE_SCENARIOS;
    return CASE_SCENARIOS.filter((c) => c.axisId === axisFilter);
  }, [axisFilter]);

  const activeCase =
    filteredCases.find((c) => c.id === selectedCaseId) || filteredCases[0] || CASE_SCENARIOS[0];

  const chosenNatureId = selectedNatureByCase[activeCase.id];
  const chosenClassId = selectedClassByCase[activeCase.id];
  const chosenOptionId = selectedOptionByCase[activeCase.id];
  const chosenOption = activeCase.options.find((o) => o.id === chosenOptionId);
  const correctOptionIndex = activeCase.options.findIndex((o) => o.isCorrect);
  const correctOption =
    correctOptionIndex >= 0 ? activeCase.options[correctOptionIndex] : undefined;

  const chosenNatureLabel = FAULT_NATURE_OPTIONS.find((o) => o.id === chosenNatureId)?.label;
  const expectedNatureLabel =
    FAULT_NATURE_OPTIONS.find((o) => o.id === activeCase.expectedNature)?.label ?? '';
  const chosenClassLabel = FAULT_CLASSIFICATION_OPTIONS.find((o) => o.id === chosenClassId)?.label;
  const expectedClassLabel =
    FAULT_CLASSIFICATION_OPTIONS.find((o) => o.id === activeCase.expectedClassification)?.label ??
    '';

  const hasAnyProgress =
    Object.keys(selectedOptionByCase).length > 0 ||
    Object.keys(selectedNatureByCase).length > 0 ||
    Object.keys(selectedClassByCase).length > 0;

  const solvedCorrectCount = useMemo(() => {
    return CASE_SCENARIOS.filter((c) => {
      const picked = selectedOptionByCase[c.id];
      return c.options.some((o) => o.id === picked && o.isCorrect);
    }).length;
  }, [selectedOptionByCase]);

  const handleSelectAxis = (axis: 'all' | AxisId) => {
    setAxisFilter(axis);
    const nextList = axis === 'all' ? CASE_SCENARIOS : CASE_SCENARIOS.filter((c) => c.axisId === axis);
    if (nextList.length > 0 && !nextList.some((c) => c.id === selectedCaseId)) {
      setSelectedCaseId(nextList[0].id);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header + Mode Switch */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#4B5D6B] dark:text-[#94A8B8]">
            <span>Reglamento del Aprendiz SENA · Acuerdo 009 de 2024</span>
            <span aria-hidden="true">·</span>
            <a
              href="https://normograma.sena.edu.co/compilacion/docs/acuerdo_sena_0009_2024.htm"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#287A00] dark:text-[#6EE748] hover:underline"
            >
              Consultar texto oficial en Normograma
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
            Apropiación Práctica del Reglamento
          </h1>
          <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
            Analiza situaciones reales del ambiente de formación para apropiar derechos, deberes,
            medidas formativas y rutas del debido proceso.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#E9EEEC] dark:bg-[#152636] rounded-lg self-start">
          <button
            type="button"
            onClick={() => setMode('casos')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'casos'
                ? 'bg-white dark:bg-[#0B2538] text-[#0B2538] dark:text-white shadow-xs'
                : 'text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            Simulador de Casos
          </button>
          <button
            type="button"
            onClick={() => setMode('guia')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'guia'
                ? 'bg-white dark:bg-[#0B2538] text-[#0B2538] dark:text-white shadow-xs'
                : 'text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Guía Estructurada
          </button>
        </div>
      </div>

      {mode === 'casos' ? (
        <div className="space-y-6">
          {/* Axis Filter Bar + Progress */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#E9EEEC] dark:bg-[#152636] rounded-lg">
              <button
                type="button"
                onClick={() => handleSelectAxis('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  axisFilter === 'all'
                    ? 'bg-white dark:bg-[#0B2538] text-[#0B2538] dark:text-white shadow-xs'
                    : 'text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white'
                }`}
              >
                Todos ({CASE_SCENARIOS.length})
              </button>
              {(['derechos_deberes', 'faltas_debido_proceso', 'etapa_tramites'] as AxisId[]).map(
                (axis) => (
                  <button
                    key={axis}
                    type="button"
                    onClick={() => handleSelectAxis(axis)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      axisFilter === axis
                        ? 'bg-white dark:bg-[#0B2538] text-[#0B2538] dark:text-white shadow-xs'
                        : 'text-[#4B5D6B] dark:text-[#94A8B8] hover:text-[#0B2538] dark:hover:text-white'
                    }`}
                  >
                    {AXIS_LABELS[axis]}
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-4 text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
              <span className="tabular-nums">
                Casos resueltos correctamente:{' '}
                <strong className="font-semibold text-[#0B2538] dark:text-[#F1F5F9]">
                  {solvedCorrectCount}/{CASE_SCENARIOS.length}
                </strong>
              </span>
              {hasAnyProgress && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOptionByCase({});
                    setSelectedNatureByCase({});
                    setSelectedClassByCase({});
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0B2538] dark:text-[#F1F5F9] hover:text-[#287A00] dark:hover:text-[#6EE748] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reiniciar práctica
                </button>
              )}
            </div>
          </div>

          {/* 2-Column Case Workbench */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Case Selector List */}
            <div className="lg:col-span-4 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl divide-y divide-[#E2E7E4] dark:divide-[#1E3142] overflow-hidden">
              {filteredCases.map((item, idx) => {
                const isSelected = item.id === activeCase.id;
                const picked = selectedOptionByCase[item.id];
                const isCorrect = item.options.some((o) => o.id === picked && o.isCorrect);
                const isWrong = picked && !isCorrect;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedCaseId(item.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#F4F9F2] dark:bg-[#132C1B]'
                        : 'bg-white dark:bg-[#101E2B] hover:bg-[#F7F8F7] dark:hover:bg-[#152636]'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8] truncate">
                        Caso {idx + 1} · {AXIS_LABELS[item.axisId]}
                      </p>
                      <p
                        className={`text-sm font-semibold leading-snug ${
                          isSelected
                            ? 'text-[#1E5C00] dark:text-[#6EE748]'
                            : 'text-[#0B2538] dark:text-[#F1F5F9]'
                        }`}
                      >
                        {item.title}
                      </p>
                    </div>
                    {isCorrect && (
                      <CheckCircle2
                        className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80] shrink-0 mt-1"
                        aria-label="Resuelto correctamente"
                      />
                    )}
                    {isWrong && (
                      <AlertCircle
                        className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-1"
                        aria-label="Por revisar"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Case Analysis Panel */}
            <div className="lg:col-span-8 bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-8 space-y-6">
              <div className="space-y-2 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-5">
                <p className="text-xs font-medium text-[#4B5D6B] dark:text-[#94A8B8]">
                  {activeCase.environment} · {activeCase.normativeTag}
                </p>
                <h2 className="text-xl font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                  {activeCase.title}
                </h2>
              </div>

              <div className="p-5 bg-[#F7F8F7] dark:bg-[#152636] border border-[#E2E7E4] dark:border-[#1E3142] rounded-xl space-y-2">
                <p className="text-xs font-semibold text-[#0B2538] dark:text-[#F1F5F9]">
                  Situación en el ambiente
                </p>
                <p className="text-sm text-[#334654] dark:text-[#CBD5E1] leading-relaxed">
                  {activeCase.situation}
                </p>
              </div>

              {/* Panel de análisis de reglamento (3 paneles) */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                      Panel de análisis de reglamento
                    </h3>
                    <p className="text-xs text-[#4B5D6B] dark:text-[#94A8B8]">
                      Evalúa la naturaleza y clasificación estimada conforme al Acuerdo 009 de 2024 y selecciona la ruta institucional.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Panel 1: Naturaleza de la falta (solo selección) */}
                  <section className="p-5 bg-[#F7F8F7] dark:bg-[#0D1822] border border-[#E2E7E4] dark:border-[#1E3142] rounded-xl space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                        1. Naturaleza de la falta
                      </span>
                      <span className="text-[11px] font-medium text-[#4B5D6B] dark:text-[#94A8B8]">
                        Art. 41° · Acuerdo 009
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {FAULT_NATURE_OPTIONS.map((opt) => {
                        const isPicked = chosenNatureId === opt.id;
                        const chipStyle = isPicked
                          ? 'bg-[#0B2538] dark:bg-[#F1F5F9] border-[#0B2538] dark:border-[#F1F5F9] text-white dark:text-[#0B2538]'
                          : 'bg-white dark:bg-[#101E2B] border-[#E2E7E4] dark:border-[#1E3142] text-[#334654] dark:text-[#CBD5E1] hover:border-[#0B2538] dark:hover:border-[#94A8B8]';

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setSelectedNatureByCase((prev) => ({
                                ...prev,
                                [activeCase.id]: opt.id,
                              }))
                            }
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${chipStyle}`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* Panel 2: Clasificación estimada (solo selección) */}
                  <section className="p-5 bg-[#F7F8F7] dark:bg-[#0D1822] border border-[#E2E7E4] dark:border-[#1E3142] rounded-xl space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                        2. Clasificación estimada
                      </span>
                      <span className="text-[11px] font-medium text-[#4B5D6B] dark:text-[#94A8B8]">
                        Arts. 42°–44° · Acuerdo 009
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {FAULT_CLASSIFICATION_OPTIONS.map((opt) => {
                        const isPicked = chosenClassId === opt.id;
                        const chipStyle = isPicked
                          ? 'bg-[#0B2538] dark:bg-[#F1F5F9] border-[#0B2538] dark:border-[#F1F5F9] text-white dark:text-[#0B2538]'
                          : 'bg-white dark:bg-[#101E2B] border-[#E2E7E4] dark:border-[#1E3142] text-[#334654] dark:text-[#CBD5E1] hover:border-[#0B2538] dark:hover:border-[#94A8B8]';

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setSelectedClassByCase((prev) => ({
                                ...prev,
                                [activeCase.id]: opt.id,
                              }))
                            }
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${chipStyle}`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </div>

                {/* Panel 3: Medida formativa o ruta institucional (opciones de respuesta) */}
                <section className="p-5 bg-[#F7F8F7] dark:bg-[#0D1822] border border-[#E2E7E4] dark:border-[#1E3142] rounded-xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                      3. Medida formativa o ruta institucional
                    </span>
                    <span className="text-[11px] font-medium text-[#4B5D6B] dark:text-[#94A8B8]">
                      Arts. 38°–51° · Opciones de decisión
                    </span>
                  </div>

                  <p className="text-sm font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                    {activeCase.question}
                  </p>

                  <div className="space-y-2.5">
                    {activeCase.options.map((opt, i) => {
                      const isPicked = chosenOptionId === opt.id;
                      let borderStyle =
                        'border-[#E2E7E4] dark:border-[#1E3142] hover:border-[#0B2538] dark:hover:border-[#94A8B8] bg-white dark:bg-[#101E2B]';
                      if (isPicked && opt.isCorrect) {
                        borderStyle =
                          'border-[#15803D] dark:border-[#4ADE80] bg-[#F2FAF4] dark:bg-[#132C1B]';
                      } else if (isPicked && !opt.isCorrect) {
                        borderStyle =
                          'border-[#B45309] dark:border-[#F59E0B] bg-[#FFFBEB] dark:bg-[#2B2110]';
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setSelectedOptionByCase((prev) => ({
                              ...prev,
                              [activeCase.id]: opt.id,
                            }))
                          }
                          className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-start gap-3.5 ${borderStyle}`}
                        >
                          <span className="font-mono text-xs font-bold text-[#4B5D6B] dark:text-[#94A8B8] mt-0.5 shrink-0">
                            {String.fromCharCode(65 + i)}.
                          </span>
                          <span className="text-sm text-[#0B2538] dark:text-[#F1F5F9] leading-relaxed">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {chosenOption && (
                    <div
                      className={`p-5 rounded-xl border space-y-4 ${
                        chosenOption.isCorrect
                          ? 'bg-[#F2FAF4] dark:bg-[#132C1B] border-[#BBF7D0] dark:border-[#245935] text-[#14532D] dark:text-[#BBF7D0]'
                          : 'bg-[#FFFBEB] dark:bg-[#2B2110] border-[#FDE68A] dark:border-[#785315] text-[#78350F] dark:text-[#FDE68A]'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs font-bold">
                          {chosenOption.isCorrect ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80] shrink-0" />
                              <span>Criterio reglamentario acertado</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0" />
                              <span>Revisa este criterio normativo</span>
                            </>
                          )}
                        </div>
                        <p className="text-sm leading-relaxed">{chosenOption.feedback}</p>
                      </div>

                      {!chosenOption.isCorrect && correctOption && (
                        <div className="p-4 rounded-lg bg-white/80 dark:bg-[#0B1722]/70 border border-[#E2E7E4] dark:border-[#2A3F52] text-[#0B2538] dark:text-[#F1F5F9] space-y-1.5">
                          <p className="text-xs font-bold text-[#1E5C00] dark:text-[#6EE748]">
                            Sustentación de la respuesta correcta (Opción{' '}
                            {String.fromCharCode(65 + correctOptionIndex)})
                          </p>
                          <p className="text-xs font-semibold leading-relaxed">
                            {correctOption.label}
                          </p>
                          <p className="text-xs text-[#334654] dark:text-[#CBD5E1] leading-relaxed">
                            {correctOption.feedback}
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        <div className="p-3.5 rounded-lg bg-white/75 dark:bg-[#0B1722]/60 border border-[#E2E7E4] dark:border-[#2A3F52] text-[#0B2538] dark:text-[#E2E8F0] space-y-1">
                          <p className="text-xs font-bold">
                            1. Naturaleza: {expectedNatureLabel}
                          </p>
                          {chosenNatureLabel && (
                            <p className="text-[11px] text-[#4B5D6B] dark:text-[#94A8B8]">
                              Tu selección: {chosenNatureLabel}
                            </p>
                          )}
                          <p className="text-xs text-[#334654] dark:text-[#CBD5E1] leading-relaxed">
                            {activeCase.natureFeedback}
                          </p>
                        </div>

                        <div className="p-3.5 rounded-lg bg-white/75 dark:bg-[#0B1722]/60 border border-[#E2E7E4] dark:border-[#2A3F52] text-[#0B2538] dark:text-[#E2E8F0] space-y-1">
                          <p className="text-xs font-bold">
                            2. Clasificación: {expectedClassLabel}
                          </p>
                          {chosenClassLabel && (
                            <p className="text-[11px] text-[#4B5D6B] dark:text-[#94A8B8]">
                              Tu selección: {chosenClassLabel}
                            </p>
                          )}
                          <p className="text-xs text-[#334654] dark:text-[#CBD5E1] leading-relaxed">
                            {activeCase.classificationFeedback}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs font-semibold opacity-90">
                        Referencia normativa: {activeCase.normativeTag}
                      </p>
                    </div>
                  )}
                </section>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Structured Regulation Guide */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {REGULATION_GUIDE.map((section) => (
            <article
              key={section.id}
              className="bg-white dark:bg-[#101E2B] border border-[#E2E7E4] dark:border-[#1E3142] rounded-2xl p-7 space-y-5"
            >
              <div className="space-y-1.5 border-b border-[#E2E7E4] dark:border-[#1E3142] pb-4">
                <p className="text-xs font-medium text-[#287A00] dark:text-[#6EE748]">
                  {section.chapterRef}
                </p>
                <h2 className="text-lg font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                  {section.title}
                </h2>
                <p className="text-sm text-[#4B5D6B] dark:text-[#94A8B8] leading-relaxed">
                  {section.summary}
                </p>
              </div>

              <div className="space-y-4">
                {section.keyPoints.map((kp) => (
                  <div key={kp.title} className="space-y-1">
                    <h3 className="text-sm font-bold text-[#0B2538] dark:text-[#F1F5F9]">
                      {kp.title}
                    </h3>
                    <p className="text-sm text-[#3E5160] dark:text-[#CBD5E1] leading-relaxed">
                      {kp.detail}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
