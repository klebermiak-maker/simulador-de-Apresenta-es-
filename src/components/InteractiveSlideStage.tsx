import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sliders,
  HelpCircle,
  Layers,
  BarChart3,
  BookOpen,
} from 'lucide-react';
import { SlideData } from '../types/slides';

interface InteractiveSlideStageProps {
  slide: SlideData;
  isPresenting: boolean;
  onUpdateSlide?: (partial: Partial<SlideData>) => void;
  onVotePoll?: (optionIndex: number) => void;
}

export const InteractiveSlideStage: React.FC<InteractiveSlideStageProps> = ({
  slide,
  isPresenting,
  onVotePoll,
}) => {
  const [simValue, setSimValue] = useState<number>(slide.simulator.defaultValue);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  const [hasVotedPoll, setHasVotedPoll] = useState<number | null>(null);
  const [imageError, setImageError] = useState<boolean>(false);

  useEffect(() => {
    setSimValue(slide.simulator.defaultValue);
    setSelectedQuizOption(null);
    setFlippedCards({});
    setHasVotedPoll(null);
    setImageError(false);
  }, [slide.id, slide.simulator.defaultValue, slide.imageUrl]);

  const { palette } = slide;

  // Parametric Simulator calculations
  const simRange = Math.max(1, slide.simulator.max - slide.simulator.min);
  const simProgress = Math.min(
    100,
    Math.max(0, ((simValue - slide.simulator.min) / simRange) * 100)
  );
  const computedOutput = Number(
    (slide.simulator.baseOffset + simValue * slide.simulator.multiplier).toFixed(1)
  );

  const simRegimeState =
    simProgress < 33
      ? {
          code: '▲ REDUZIDO',
          text: slide.simulator.lowStateText,
          toneColor: '#D97706',
        }
      : simProgress > 75
        ? {
            code: '● PICO ATIVO',
            text: slide.simulator.highStateText,
            toneColor: '#059669',
          }
        : {
            code: '● NOMINAL',
            text: slide.simulator.nominalStateText,
            toneColor: palette.accentHex,
          };

  const totalPollVotes = slide.poll.votes.reduce((a, b) => a + b, 0) || 1;

  return (
    <div
      style={{
        backgroundColor: palette.bgHex,
        color: palette.textHex,
        borderColor: palette.borderHex,
        padding: `${slide.paddingPx}px`,
      }}
      className={`w-full rounded-xl border transition-all duration-150 flex flex-col justify-between ${
        isPresenting ? 'min-h-[600px] shadow-xl' : 'min-h-[520px] shadow-sm'
      }`}
    >
      {/* Top Kicker & Stage Metadata (Zero-Pill clean text with separators) */}
      <div>
        <div
          style={{ color: palette.mutedTextHex }}
          className={`flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b text-xs font-mono tabular-nums`}
        >
          <div className="flex items-center gap-2">
            <span style={{ color: palette.accentHex }} className="font-semibold">
              {slide.kicker}
            </span>
            <span aria-hidden="true">·</span>
            <span>Slide {String(slide.stageNumber).padStart(2, '0')}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>Proporção 16:9</span>
            <span aria-hidden="true">·</span>
            <span>
              {slide.widgetType === 'simulator'
                ? 'Simulação Interativa'
                : slide.widgetType === 'quiz'
                  ? 'Verificação Conceitual'
                  : slide.widgetType === 'flashcard'
                    ? 'Revisão Ativa'
                    : slide.widgetType === 'poll'
                      ? 'Enquete da Turma'
                      : 'Modo Expositivo'}
            </span>
          </div>
        </div>

        {/* Title & Subtitle */}
        <div className={slide.alignment === 'center' ? 'text-center max-w-3xl mx-auto mb-6' : 'mb-6'}>
          <h2
            style={{
              fontSize: `${slide.titleSizePx}px`,
              lineHeight: 1.2,
              color: palette.textHex,
            }}
            className="font-display font-bold tracking-tight text-balance mb-2"
          >
            {slide.title}
          </h2>
          <p
            style={{
              fontSize: `${Math.max(14, slide.bodySizePx)}px`,
              color: palette.mutedTextHex,
            }}
            className="leading-relaxed max-w-3xl"
          >
            {slide.subtitle}
          </p>
        </div>

        {/* Main 2-Column Educational Sandbox Grid */}
        <div
          className={`grid gap-6 items-stretch ${
            slide.layout === 'stage-focus'
              ? 'grid-cols-1'
              : 'grid-cols-1 lg:grid-cols-12'
          }`}
        >
          {/* Left Column: Core Evidence, Diagram & Formula */}
          <div
            className={
              slide.layout === 'stage-focus'
                ? 'space-y-4'
                : 'lg:col-span-7 flex flex-col justify-between space-y-4'
            }
          >
            {/* Visual Diagram Slot with Zero-Broken-Image Policy */}
            {slide.imageUrl && (
              <div
                style={{
                  backgroundColor: palette.surfaceHex,
                  borderColor: palette.borderHex,
                }}
                className="rounded-lg border overflow-hidden"
              >
                {!imageError ? (
                  <div className="relative aspect-16/9 w-full overflow-hidden bg-slate-900/5">
                    <img
                      src={slide.imageUrl}
                      alt={slide.imageCaption || slide.title}
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="aspect-16/9 w-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-sky-500/10 via-slate-500/5 to-emerald-500/10">
                    <BookOpen className="w-8 h-8 mb-2 opacity-70" style={{ color: palette.accentHex }} />
                    <p className="text-sm font-medium">{slide.title}</p>
                    <p className="text-xs opacity-75 mt-1">{slide.calloutFormulaOrFact}</p>
                  </div>
                )}
                {slide.imageCaption && (
                  <div
                    style={{
                      color: palette.mutedTextHex,
                      borderColor: palette.borderHex,
                    }}
                    className="px-3 py-2 text-xs border-t font-mono flex items-center justify-between"
                  >
                    <span className="truncate">{slide.imageCaption}</span>
                    <span className="shrink-0 ml-2">Fig. {slide.stageNumber}.1</span>
                  </div>
                )}
              </div>
            )}

            {/* Key Evidence List */}
            <ul className="space-y-2.5">
              {slide.bullets.map((bullet, idx) => (
                <li
                  key={idx}
                  style={{
                    fontSize: `${slide.bodySizePx}px`,
                    color: palette.textHex,
                  }}
                  className="flex items-start gap-3 leading-relaxed"
                >
                  <span
                    style={{ color: palette.accentHex }}
                    className="font-mono text-xs font-semibold mt-1 shrink-0 tabular-nums"
                  >
                    0{idx + 1}.
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            {/* Scientific Formula or Quantitative Anchor */}
            {slide.calloutFormulaOrFact && (
              <div
                style={{
                  backgroundColor: palette.surfaceHex,
                  borderColor: palette.borderHex,
                  color: palette.textHex,
                }}
                className="px-4 py-3 rounded-lg border font-mono text-xs sm:text-sm flex items-center justify-between gap-4"
              >
                <span className="font-medium">{slide.calloutFormulaOrFact}</span>
                <span
                  style={{ color: palette.mutedTextHex }}
                  className="text-xs shrink-0 hidden sm:inline"
                >
                  Referência Quantitativa
                </span>
              </div>
            )}
          </div>

          {/* Right Column: Interactive Student Learning Widget */}
          {slide.widgetType !== 'none' && (
            <div
              style={{
                backgroundColor: palette.surfaceHex,
                borderColor: palette.borderHex,
              }}
              className={
                slide.layout === 'stage-focus'
                  ? 'rounded-lg border p-5'
                  : 'lg:col-span-5 rounded-lg border p-5 flex flex-col justify-between'
              }
            >
              {/* WIDGET 1: PARAMETRIC SIMULATOR */}
              {slide.widgetType === 'simulator' && (
                <div className="space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b" style={{ borderColor: palette.borderHex }}>
                      <div className="flex items-center gap-2">
                        <Sliders className="w-4 h-4 shrink-0" style={{ color: palette.accentHex }} />
                        <span className="text-xs font-mono font-semibold">
                          Laboratório Paramétrico ao Vivo
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSimValue(slide.simulator.defaultValue)}
                        style={{ color: palette.mutedTextHex }}
                        className="text-xs hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
                        title="Restaurar valor padrão"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Restaurar
                      </button>
                    </div>

                    {/* Explicit Labeled Slider with Current Value and Unit */}
                    <div className="mb-4">
                      <div className="flex items-baseline justify-between gap-2 mb-1.5">
                        <label
                          htmlFor={`sim-slider-${slide.id}`}
                          className="text-xs font-medium"
                          style={{ color: palette.mutedTextHex }}
                        >
                          {slide.simulator.parameterLabel}:
                        </label>
                        <span
                          className="text-base font-mono font-bold tabular-nums"
                          style={{ color: palette.accentHex }}
                        >
                          {simValue} {slide.simulator.unit}
                        </span>
                      </div>

                      <input
                        id={`sim-slider-${slide.id}`}
                        type="range"
                        min={slide.simulator.min}
                        max={slide.simulator.max}
                        step={slide.simulator.step}
                        value={simValue}
                        onChange={(e) => setSimValue(Number(e.target.value))}
                        className="w-full accent-[#0284C7] cursor-pointer h-2 rounded-lg"
                      />

                      <div
                        className="flex justify-between text-[11px] font-mono tabular-nums mt-1"
                        style={{ color: palette.mutedTextHex }}
                      >
                        <span>
                          Mín: {slide.simulator.min} {slide.simulator.unit}
                        </span>
                        <span>
                          Máx: {slide.simulator.max} {slide.simulator.unit}
                        </span>
                      </div>
                    </div>

                    {/* Dynamic Output Gauge & Visual Flow Response */}
                    <div
                      style={{
                        backgroundColor: palette.bgHex,
                        borderColor: palette.borderHex,
                      }}
                      className="p-3.5 rounded-lg border space-y-2.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs" style={{ color: palette.mutedTextHex }}>
                          {slide.simulator.outputLabel}
                        </span>
                        <span className="text-xl font-mono font-bold tabular-nums">
                          {computedOutput} {slide.simulator.outputUnit}
                        </span>
                      </div>

                      {/* Animated Comparative Scaling Bar */}
                      <div className="w-full h-2.5 rounded-full overflow-hidden bg-slate-500/15">
                        <div
                          style={{
                            width: `${Math.max(6, simProgress)}%`,
                            backgroundColor: simRegimeState.toneColor,
                          }}
                          className="h-full transition-all duration-150"
                        />
                      </div>

                      {/* Dual-coded state indicator (icon glyph + text label, never hue alone) */}
                      <div className="flex items-center justify-between text-xs font-mono pt-1">
                        <span
                          style={{ color: simRegimeState.toneColor }}
                          className="font-semibold"
                        >
                          {simRegimeState.code}
                        </span>
                        <span
                          style={{ color: palette.mutedTextHex }}
                          className="truncate ml-2"
                        >
                          {simRegimeState.text}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{ color: palette.mutedTextHex }}
                    className="text-[11px] font-mono pt-2 border-t flex items-center justify-between"
                  >
                    <span>Modelo: {slide.simulator.formulaDisplay}</span>
                  </div>
                </div>
              )}

              {/* WIDGET 2: CONCEPTUAL QUIZ */}
              {slide.widgetType === 'quiz' && (
                <div className="space-y-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b" style={{ borderColor: palette.borderHex }}>
                      <div className="flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 shrink-0" style={{ color: palette.accentHex }} />
                        <span className="text-xs font-mono font-semibold">
                          Desafio Conceitual para a Turma
                        </span>
                      </div>
                      {selectedQuizOption !== null && (
                        <button
                          type="button"
                          onClick={() => setSelectedQuizOption(null)}
                          className="text-xs hover:underline whitespace-nowrap shrink-0"
                          style={{ color: palette.mutedTextHex }}
                        >
                          Tentar novamente
                        </button>
                      )}
                    </div>

                    <p className="text-sm font-semibold mb-3 leading-snug">
                      {slide.quiz.question}
                    </p>

                    <div className="space-y-2">
                      {slide.quiz.options.map((option, idx) => {
                        const isSelected = selectedQuizOption === idx;
                        const isCorrect = idx === slide.quiz.correctIndex;
                        const showResult = selectedQuizOption !== null;

                        let borderColor = palette.borderHex;
                        let statusText = '';
                        if (showResult && isCorrect) {
                          borderColor = '#059669';
                          statusText = '● CORRETA';
                        } else if (showResult && isSelected && !isCorrect) {
                          borderColor = '#DC2626';
                          statusText = '■ INCORRETA';
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedQuizOption(idx)}
                            style={{
                              borderColor,
                              backgroundColor: isSelected ? palette.bgHex : 'transparent',
                            }}
                            className="w-full text-left p-2.5 rounded-lg border text-xs transition-colors flex items-start justify-between gap-2 hover:opacity-90"
                          >
                            <span className="leading-relaxed">
                              <strong className="font-mono mr-1.5">
                                {String.fromCharCode(65 + idx)})
                              </strong>
                              {option}
                            </span>
                            {showResult && isCorrect && (
                              <span className="text-[11px] font-mono font-semibold text-emerald-600 shrink-0 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {statusText}
                              </span>
                            )}
                            {showResult && isSelected && !isCorrect && (
                              <span className="text-[11px] font-mono font-semibold text-red-600 shrink-0 flex items-center gap-1">
                                <XCircle className="w-3.5 h-3.5" />
                                {statusText}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {selectedQuizOption !== null && (
                    <div
                      style={{
                        backgroundColor: palette.bgHex,
                        borderColor: palette.borderHex,
                      }}
                      className="p-3 rounded-lg border text-xs leading-relaxed"
                    >
                      <span className="font-semibold block mb-0.5">
                        Explicação Pedagógica:
                      </span>
                      <span style={{ color: palette.mutedTextHex }}>
                        {slide.quiz.explanation}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* WIDGET 3: ACTIVE RECALL FLASHCARDS */}
              {slide.widgetType === 'flashcard' && (
                <div className="space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b" style={{ borderColor: palette.borderHex }}>
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 shrink-0" style={{ color: palette.accentHex }} />
                        <span className="text-xs font-mono font-semibold">
                          Cartões de Revisão Ativa (Clique para virar)
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {slide.flashcards.map((card, idx) => {
                        const isFlipped = !!flippedCards[idx];
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setFlippedCards((prev) => ({
                                ...prev,
                                [idx]: !prev[idx],
                              }))
                            }
                            style={{
                              backgroundColor: palette.bgHex,
                              borderColor: isFlipped ? palette.accentHex : palette.borderHex,
                            }}
                            className="w-full text-left p-3.5 rounded-lg border transition-all"
                          >
                            <div className="flex items-center justify-between text-[11px] font-mono mb-1.5" style={{ color: palette.mutedTextHex }}>
                              <span>
                                Cartão 0{idx + 1} · {isFlipped ? 'Verso (Resposta)' : 'Frente (Conceito)'}
                              </span>
                              <span style={{ color: palette.accentHex }} className="font-semibold">
                                {isFlipped ? 'Ocultar resposta' : 'Revelar resposta →'}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm font-medium leading-relaxed">
                              {isFlipped ? card.back : card.front}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <p className="text-[11px] font-mono" style={{ color: palette.mutedTextHex }}>
                    Dica: Peça para a turma definir o conceito antes de clicar no cartão.
                  </p>
                </div>
              )}

              {/* WIDGET 4: LIVE CLASSROOM POLL */}
              {slide.widgetType === 'poll' && (
                <div className="space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b" style={{ borderColor: palette.borderHex }}>
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 shrink-0" style={{ color: palette.accentHex }} />
                        <span className="text-xs font-mono font-semibold">
                          Enquete de Debate ao Vivo ({totalPollVotes} votos)
                        </span>
                      </div>
                    </div>

                    <p className="text-sm font-semibold mb-3 leading-snug">
                      {slide.poll.question}
                    </p>

                    <div className="space-y-2.5">
                      {slide.poll.options.map((opt, idx) => {
                        const votes = slide.poll.votes[idx] ?? 5;
                        const pct = Math.round((votes / totalPollVotes) * 100);
                        const isVoted = hasVotedPoll === idx;

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setHasVotedPoll(idx);
                              onVotePoll?.(idx);
                            }}
                            style={{
                              backgroundColor: palette.bgHex,
                              borderColor: isVoted ? palette.accentHex : palette.borderHex,
                            }}
                            className="w-full text-left p-2.5 rounded-lg border text-xs space-y-1.5 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium">{opt}</span>
                              <span className="font-mono tabular-nums font-semibold">
                                {pct}% ({votes})
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full overflow-hidden bg-slate-500/15">
                              <div
                                style={{
                                  width: `${pct}%`,
                                  backgroundColor: palette.accentHex,
                                }}
                                className="h-full transition-all duration-150"
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <p className="text-[11px] font-mono" style={{ color: palette.mutedTextHex }}>
                    Clique em uma opção para registrar votos da turma em tempo real.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Slide Footer Bar */}
      <div
        style={{
          color: palette.mutedTextHex,
          borderColor: palette.borderHex,
        }}
        className="mt-6 pt-3 border-t flex items-center justify-between text-xs font-mono tabular-nums"
      >
        <span>Atelier Slides · Simulador Acadêmico</span>
        <span>Etapa {slide.stageNumber}</span>
      </div>
    </div>
  );
};
