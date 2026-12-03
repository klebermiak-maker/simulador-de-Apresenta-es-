import React from 'react';
import {
  Wand2,
  Sparkles,
  Check,
  AlertTriangle,
  AlertOctagon,
  Sliders,
  Clock,
  Eye,
  Type as TypeIcon,
  RefreshCw,
} from 'lucide-react';
import {
  AICritiqueResponse,
  AutoFixActionType,
  DesignTelemetryReport,
  SlideData,
} from '../types/slides';

interface DesignFeedbackDeckProps {
  slide: SlideData;
  telemetry: DesignTelemetryReport;
  onApplyAutoFix: (action: AutoFixActionType) => void;
  onSimulateDesignFlaw: () => void;
  aiCritique: AICritiqueResponse | null;
  isCritiquing: boolean;
  critiqueError: string | null;
  onRequestAICritique: () => void;
  onApplyAIOptimizedSlide: (optimized: AICritiqueResponse['optimizedVersion']) => void;
}

export const DesignFeedbackDeck: React.FC<DesignFeedbackDeckProps> = ({
  telemetry,
  onApplyAutoFix,
  onSimulateDesignFlaw,
  aiCritique,
  isCritiquing,
  critiqueError,
  onRequestAICritique,
  onApplyAIOptimizedSlide,
}) => {
  const actionableIssues = telemetry.criteria.filter((c) => c.autoFixType);

  return (
    <div className="space-y-5">
      {/* Real-time Telemetry Summary Header */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-[#E2E8F0]">
          <div>
            <div className="text-xs font-mono text-slate-500 mb-1">
              Telemetria de Design em Tempo Real
            </div>
            <h3 className="text-lg font-display font-bold text-[#0F172A]">
              {telemetry.gradeLabel}
            </h3>
          </div>
          <div className="text-right shrink-0">
            <div className="text-2xl font-mono font-bold tabular-nums text-[#0284C7]">
              {telemetry.overallScore}
              <span className="text-sm font-normal text-slate-400">/100</span>
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              Índice Pedagógico
            </div>
          </div>
        </div>

        {/* Quantitative Metrics Strip (Tabular Numerals, Unboxed Metadata) */}
        <div className="grid grid-cols-3 gap-3 text-left">
          <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <Eye className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>Contraste</span>
            </div>
            <div className="font-mono font-bold text-sm tabular-nums text-[#0F172A]">
              {telemetry.contrastRatio}:1 · {telemetry.wcagLevel}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <TypeIcon className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>Densidade</span>
            </div>
            <div className="font-mono font-bold text-sm tabular-nums text-[#0F172A]">
              {telemetry.wordCount} palavras
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <Clock className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>Tempo Oral</span>
            </div>
            <div className="font-mono font-bold text-sm tabular-nums text-[#0F172A]">
              ~{telemetry.estimatedSpeakSeconds}s
            </div>
          </div>
        </div>

        {/* Educational Stress-Test Trigger so students can witness real-time feedback */}
        <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
          <span className="text-xs text-slate-500">
            Quer testar o detector de erros visuais?
          </span>
          <button
            type="button"
            onClick={onSimulateDesignFlaw}
            className="px-3 py-1.5 text-xs font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Simular Slide com Erros
          </button>
        </div>
      </div>

      {/* 5 Live Rubric Criteria Cards with Explicit Dual-Coded Labels (No Hue-Only Signaling) */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-display font-bold text-[#0F172A]">
            Diagnóstico por Critério Visual & Didático
          </h4>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {telemetry.criteria.filter((c) => c.severity === 'nominal').length}/5 nominais
          </span>
        </div>

        <div className="space-y-2.5">
          {telemetry.criteria.map((item) => {
            const isNominal = item.severity === 'nominal';
            const isWarning = item.severity === 'warning';

            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-lg border transition-colors ${
                  isNominal
                    ? 'bg-[#F8FAFC] border-[#E2E8F0]'
                    : isWarning
                      ? 'bg-amber-50/50 border-amber-200'
                      : 'bg-red-50/50 border-red-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-mono text-slate-500">
                    {item.category} · Meta: {item.targetRange}
                  </span>
                  <span
                    className={`text-xs font-mono font-semibold flex items-center gap-1 shrink-0 ${
                      isNominal
                        ? 'text-[#059669]'
                        : isWarning
                          ? 'text-[#D97706]'
                          : 'text-[#DC2626]'
                    }`}
                  >
                    {isNominal ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : isWarning ? (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    ) : (
                      <AlertOctagon className="w-3.5 h-3.5" />
                    )}
                    {item.statusLabel}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2 mb-1">
                  <h5 className="text-xs font-semibold text-[#0F172A]">
                    {item.title}
                  </h5>
                  <span className="text-xs font-mono font-semibold tabular-nums text-slate-700 shrink-0">
                    {item.measuredValue}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.advice}
                </p>

                {item.autoFixType && item.autoFixLabel && (
                  <div className="mt-2.5 pt-2 border-t border-slate-200/80 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onApplyAutoFix(item.autoFixType!)}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      {item.autoFixLabel}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {actionableIssues.length > 1 && (
          <button
            type="button"
            onClick={() =>
              actionableIssues.forEach((issue) => {
                if (issue.autoFixType) onApplyAutoFix(issue.autoFixType);
              })
            }
            className="w-full py-2 px-4 text-xs font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Sliders className="w-3.5 h-3.5" />
            Corrigir Todos os {actionableIssues.length} Alertas Visuais com 1 Clique
          </button>
        )}
      </div>

      {/* Gemini AI Pedagogical & Design Mentor Card */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-mono text-[#0284C7] font-semibold mb-0.5">
              Mentoria Pedagógica com IA (Gemini)
            </div>
            <h4 className="text-sm font-display font-bold text-[#0F172A]">
              Avaliação Profunda & Reescrita Inteligente
            </h4>
          </div>

          <button
            type="button"
            onClick={onRequestAICritique}
            disabled={isCritiquing}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {isCritiquing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Analisando...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                Analisar Slide com IA
              </>
            )}
          </button>
        </div>

        {critiqueError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {critiqueError}
          </div>
        )}

        {!aiCritique && !isCritiquing && !critiqueError && (
          <p className="text-xs text-slate-600 leading-relaxed">
            Solicite uma avaliação da IA para receber sugestões personalizadas de
            clareza científica, ritmo de fala e uma versão enxuta pronta para aplicar
            ao slide atual.
          </p>
        )}

        {aiCritique && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <span className="font-mono font-semibold text-[#0F172A] block mb-1">
                Diagnóstico Geral:
              </span>
              <p className="text-slate-700 leading-relaxed">
                {aiCritique.summaryVerdict}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                <span className="font-mono font-semibold text-[#0284C7] block mb-1">
                  Design & Hierarquia Visual:
                </span>
                <p className="text-slate-600 leading-relaxed">
                  {aiCritique.visualCritique}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                <span className="font-mono font-semibold text-[#059669] block mb-1">
                  Didática & Engajamento da Turma:
                </span>
                <p className="text-slate-600 leading-relaxed">
                  {aiCritique.pedagogicalCritique}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                <span className="font-mono font-semibold text-amber-700 block mb-1">
                  Dica de Oratória:
                </span>
                <p className="text-slate-600 leading-relaxed">
                  {aiCritique.pacingTip}
                </p>
              </div>
            </div>

            {/* 1-Click Apply AI Optimized Slide Content */}
            <div className="p-3.5 rounded-lg bg-sky-50/70 border border-sky-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-[#0F172A]">
                  Versão Otimizada Sugerida pela IA
                </span>
                <button
                  type="button"
                  onClick={() => onApplyAIOptimizedSlide(aiCritique.optimizedVersion)}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  Aplicar ao Slide
                </button>
              </div>
              <p className="font-semibold text-[#0F172A]">
                {aiCritique.optimizedVersion.title}
              </p>
              <ul className="space-y-1 text-slate-600">
                {aiCritique.optimizedVersion.bullets.map((b, i) => (
                  <li key={i}>
                    • {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
