/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Copy,
  Mic,
  Sliders,
  FileText,
  Layers,
  Download,
} from 'lucide-react';
import {
  AICritiqueResponse,
  AutoFixActionType,
  InteractiveWidgetType,
  SlideData,
  SlideLayoutMode,
} from './types/slides';
import { INITIAL_SLIDES } from './data/initialSlides';
import { analyzeSlideDesign, CURATED_PALETTES } from './utils/designAnalyzer';
import { InteractiveSlideStage } from './components/InteractiveSlideStage';
import { DesignFeedbackDeck } from './components/DesignFeedbackDeck';
import { AISlideGeneratorModal } from './components/AISlideGeneratorModal';

type EditorTab = 'content' | 'design' | 'interactivity' | 'notes';

export default function App() {
  const [slides, setSlides] = useState<SlideData[]>(INITIAL_SLIDES);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [activeEditorTab, setActiveEditorTab] = useState<EditorTab>('content');
  const [isPresenting, setIsPresenting] = useState<boolean>(false);
  const [showSpeakerNotesInSim, setShowSpeakerNotesInSim] = useState<boolean>(true);

  // Rehearsal timer state
  const [rehearsalSeconds, setRehearsalSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // AI Slide Generator Modal state
  const [isAIModalOpen, setIsAIModalOpen] = useState<boolean>(false);
  const [isGeneratingSlide, setIsGeneratingSlide] = useState<boolean>(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  // AI Critique state per slide id
  const [aiCritiquesBySlide, setAiCritiquesBySlide] = useState<
    Record<string, AICritiqueResponse>
  >({});
  const [isCritiquing, setIsCritiquing] = useState<boolean>(false);
  const [critiqueError, setCritiqueError] = useState<string | null>(null);

  const activeSlide = slides[activeSlideIndex] || slides[0];

  // Real-time Design Telemetry calculation on every change
  const activeTelemetry = useMemo(
    () => analyzeSlideDesign(activeSlide),
    [activeSlide]
  );

  // Stopwatch effect for rehearsal simulator
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = window.setInterval(() => {
      setRehearsalSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isTimerRunning]);

  // Keyboard navigation during rehearsal mode
  useEffect(() => {
    if (!isPresenting) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setActiveSlideIndex((prev) => Math.min(slides.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveSlideIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'Escape') {
        setIsPresenting(false);
        setIsTimerRunning(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPresenting, slides.length]);

  const updateActiveSlide = (partial: Partial<SlideData>) => {
    setSlides((prev) =>
      prev.map((item, idx) =>
        idx === activeSlideIndex ? { ...item, ...partial } : item
      )
    );
  };

  const handleVotePoll = (optionIndex: number) => {
    const updatedVotes = [...activeSlide.poll.votes];
    updatedVotes[optionIndex] = (updatedVotes[optionIndex] ?? 0) + 1;
    updateActiveSlide({
      poll: {
        ...activeSlide.poll,
        votes: updatedVotes,
      },
    });
  };

  // Instant 1-Click Auto-Fix engine for real-time design feedback
  const handleApplyAutoFix = (action: AutoFixActionType) => {
    if (action === 'fix-contrast') {
      updateActiveSlide({ palette: CURATED_PALETTES[0] });
    } else if (action === 'fix-body-legibility') {
      updateActiveSlide({
        bodySizePx: 17,
        titleSizePx: Math.max(30, activeSlide.titleSizePx),
      });
    } else if (action === 'fix-hierarchy') {
      const targetBody = Math.max(16, activeSlide.bodySizePx);
      updateActiveSlide({
        bodySizePx: targetBody,
        titleSizePx: Math.round(targetBody * 1.85),
      });
    } else if (action === 'fix-whitespace') {
      updateActiveSlide({ paddingPx: 32 });
    } else if (action === 'enable-interactivity') {
      updateActiveSlide({ widgetType: 'simulator' });
    } else if (action === 'fix-word-density') {
      const condensedBullets = activeSlide.bullets.slice(0, 3).map((b) => {
        const words = b.trim().split(/\s+/);
        if (words.length <= 12) return b;
        return words.slice(0, 11).join(' ') + '.';
      });
      const titleWords = activeSlide.title.trim().split(/\s+/);
      const condensedTitle =
        titleWords.length > 9
          ? titleWords.slice(0, 8).join(' ')
          : activeSlide.title;
      updateActiveSlide({
        title: condensedTitle,
        bullets: condensedBullets,
      });
    }
  };

  // Pedagogical Stress Test: Intentionally introduce design errors so student sees live telemetry react
  const handleSimulateDesignFlaw = () => {
    updateActiveSlide({
      palette: CURATED_PALETTES[4], // Low contrast gray-on-gray palette
      titleSizePx: 18,
      bodySizePx: 13,
      paddingPx: 12,
      widgetType: 'none',
      bullets: [
        'Este tópico foi propositalmente expandido com dezenas de palavras extras para demonstrar como uma parede de texto sobrecarrega a memória de trabalho dos estudantes durante uma explicação oral em sala de aula.',
        'Quando os estudantes precisam ler parágrafos longos projetados com fonte minúscula de 13 pixels e baixo contraste cromático, ocorre o efeito de redundância descrito por Richard Mayer.',
        'Clique nos botões azuis de correção rápida à direita ou peça ajuda à Mentoria de IA para restaurar a legibilidade AAA, a escala tipográfica e a interatividade.',
      ],
    });
  };

  const handleAddBlankSlide = () => {
    const nextNumber = slides.length + 1;
    const newSlide: SlideData = {
      id: `slide-custom-${Date.now()}`,
      stageNumber: nextNumber,
      kicker: `Etapa 0${nextNumber} · Novo Conceito Interativo`,
      title: 'Título Claro do Conceito Central da Aula',
      subtitle: 'Contextualize o fenômeno ou problema em uma frase direta.',
      bullets: [
        'Primeiro princípio fundamental com no máximo doze palavras.',
        'Evidência experimental ou relação de causa e efeito observada.',
        'Aplicação prática do conceito no cotidiano dos estudantes.',
      ],
      calloutFormulaOrFact: 'Relação-Chave: ΔE = Q − W',
      speakerNotes:
        'Apresente o título, faça uma pausa para perguntar a hipótese inicial da turma e utilize o componente interativo ao lado.',
      layout: 'split-interactive',
      palette: CURATED_PALETTES[0],
      titleSizePx: 30,
      bodySizePx: 16,
      paddingPx: 32,
      alignment: 'left',
      widgetType: 'quiz',
      quiz: {
        question: 'Qual variável determina diretamente o comportamento deste sistema?',
        options: [
          'A conservação de energia e o gradiente térmico',
          'Apenas a cor superficial do recipiente externo',
          'O sistema permanece estático independentemente do meio',
        ],
        correctIndex: 0,
        explanation:
          'Pela Primeira Lei da Termodinâmica, a variação da energia interna responde ao balanço entre calor trocado e trabalho realizado.',
      },
      simulator: {
        parameterLabel: 'Variável de Controle',
        unit: 'unid.',
        min: 10,
        max: 100,
        step: 5,
        defaultValue: 50,
        outputLabel: 'Resposta do Sistema',
        outputUnit: '%',
        multiplier: 0.95,
        baseOffset: 2,
        formulaDisplay: 'Y = 2 + 0.95 × X',
        lowStateText: 'Regime Subcrítico',
        nominalStateText: 'Operação Nominal Estável',
        highStateText: 'Regime de Alta Intensidade',
      },
      flashcards: [
        {
          front: 'Conceito Fundamental 01',
          back: 'Síntese clara da definição para revisão ativa com a turma.',
        },
        {
          front: 'Aplicação Prática 02',
          back: 'Exemplo concreto onde o fenômeno ocorre na natureza ou engenharia.',
        },
      ],
      poll: {
        question: 'Qual hipótese parece mais provável antes do experimento?',
        options: ['Hipótese A: Crescimento linear', 'Hipótese B: Equilíbrio dinâmico', 'Hipótese C: Queda exponencial'],
        votes: [8, 12, 5],
      },
    };
    setSlides((prev) => [...prev, newSlide]);
    setActiveSlideIndex(slides.length);
  };

  const handleDuplicateSlide = () => {
    const nextNumber = slides.length + 1;
    const copy: SlideData = {
      ...activeSlide,
      id: `slide-copy-${Date.now()}`,
      stageNumber: nextNumber,
      title: `${activeSlide.title} (Cópia)`,
    };
    setSlides((prev) => [...prev, copy]);
    setActiveSlideIndex(slides.length);
  };

  const handleDeleteSlide = () => {
    if (slides.length <= 1) return;
    const updated = slides
      .filter((_, idx) => idx !== activeSlideIndex)
      .map((s, idx) => ({ ...s, stageNumber: idx + 1 }));
    setSlides(updated);
    setActiveSlideIndex(Math.max(0, activeSlideIndex - 1));
  };

  const handleExportDeckJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(slides, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'apresentacao-atelier-slides.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Call Server-Side Gemini API to generate a new interactive slide
  const handleGenerateSlideWithAI = async (params: {
    topic: string;
    subjectArea: string;
    gradeLevel: string;
    widgetType: InteractiveWidgetType;
    visualTheme: string;
  }) => {
    setIsGeneratingSlide(true);
    setGenerateError(null);
    try {
      const response = await fetch('/api/ai/generate-slide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Falha ao gerar slide com IA.');
      }

      const nextNumber = slides.length + 1;
      const chosenPalette =
        CURATED_PALETTES.find((p) => p.id === params.visualTheme) ||
        CURATED_PALETTES[0];

      const newSlide: SlideData = {
        id: `slide-ai-${Date.now()}`,
        stageNumber: nextNumber,
        kicker: data.kicker || `Etapa 0${nextNumber} · ${params.subjectArea}`,
        title: data.title || params.topic,
        subtitle: data.subtitle || 'Slide gerado com assistência pedagógica de IA.',
        bullets:
          Array.isArray(data.bullets) && data.bullets.length > 0
            ? data.bullets.slice(0, 4)
            : ['Conceito principal sintetizado pela IA.'],
        calloutFormulaOrFact:
          data.calloutFormulaOrFact || 'Referência Conceitual Verificada',
        speakerNotes:
          data.speakerNotes ||
          'Explique os pontos principais e convide a turma a interagir com o quadro lateral.',
        layout: 'split-interactive',
        palette: chosenPalette,
        titleSizePx: 30,
        bodySizePx: 16,
        paddingPx: 32,
        alignment: 'left',
        widgetType: params.widgetType,
        quiz: data.quiz || activeSlide.quiz,
        simulator: data.simulator || activeSlide.simulator,
        flashcards:
          Array.isArray(data.flashcards) && data.flashcards.length > 0
            ? data.flashcards
            : activeSlide.flashcards,
        poll: {
          question: data.poll?.question || 'Qual aspecto deste tema mais chama sua atenção?',
          options:
            Array.isArray(data.poll?.options) && data.poll.options.length >= 2
              ? data.poll.options
              : ['Impacto Científico', 'Aplicação Cotidiana', 'Desafios Futuros'],
          votes: [9, 11, 6],
        },
      };

      setSlides((prev) => [...prev, newSlide]);
      setActiveSlideIndex(slides.length);
      setIsAIModalOpen(false);
    } catch (err: any) {
      setGenerateError(err?.message || 'Erro de comunicação com o servidor IA.');
    } finally {
      setIsGeneratingSlide(false);
    }
  };

  // Call Server-Side Gemini API to critique active slide design & pedagogy
  const handleRequestAICritique = async () => {
    setIsCritiquing(true);
    setCritiqueError(null);
    try {
      const response = await fetch('/api/ai/critique-slide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slide: activeSlide,
          metrics: {
            wordCount: activeTelemetry.wordCount,
            contrastRatio: activeTelemetry.contrastRatio,
            hierarchyRatio: activeTelemetry.hierarchyRatio,
            overallScore: activeTelemetry.overallScore,
          },
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Falha ao analisar slide com IA.');
      }
      setAiCritiquesBySlide((prev) => ({
        ...prev,
        [activeSlide.id]: data,
      }));
    } catch (err: any) {
      setCritiqueError(err?.message || 'Erro ao solicitar avaliação da IA.');
    } finally {
      setIsCritiquing(false);
    }
  };

  const handleApplyAIOptimizedSlide = (
    optimized: AICritiqueResponse['optimizedVersion']
  ) => {
    updateActiveSlide({
      title: optimized.title,
      subtitle: optimized.subtitle,
      bullets: optimized.bullets,
      calloutFormulaOrFact: optimized.calloutFormulaOrFact,
      titleSizePx: optimized.recommendedTitleSizePx || 30,
      bodySizePx: optimized.recommendedBodySizePx || 16,
    });
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* STRICT 3-ZONE TOP BAR CONTRACT */}
      <header className="flex items-center justify-between gap-8 px-6 py-4 bg-white border-b border-[#E2E8F0]">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setIsPresenting(false);
          }}
          className="text-lg font-display font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
        >
          Atelier Slides
        </a>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <a
            href="#estudio"
            onClick={(e) => {
              e.preventDefault();
              setIsPresenting(false);
              setActiveEditorTab('content');
            }}
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Estúdio Interativo
          </a>
          <a
            href="#tipografia"
            onClick={(e) => {
              e.preventDefault();
              setIsPresenting(false);
              setActiveEditorTab('design');
            }}
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Escala & Contraste
          </a>
          <a
            href="#mecanicas"
            onClick={(e) => {
              e.preventDefault();
              setIsPresenting(false);
              setActiveEditorTab('interactivity');
            }}
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Mecânicas Ativas
          </a>
          <a
            href="#gerador-ia"
            onClick={(e) => {
              e.preventDefault();
              setIsAIModalOpen(true);
            }}
            className="hover:text-[#0284C7] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Gerador com IA
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              const nextState = !isPresenting;
              setIsPresenting(nextState);
              setIsTimerRunning(nextState);
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {isPresenting ? 'Voltar ao Estúdio' : 'Simular Apresentação'}
          </button>
        </div>
      </header>

      {/* MODE A: FULL CLASSROOM REHEARSAL SIMULATOR */}
      {isPresenting ? (
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-6 flex flex-col justify-between gap-6">
          {/* Rehearsal Control Strip */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
              <span className="font-semibold text-[#0F172A]">
                Modo Ensaio de Sala de Aula
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-600">
                Slide {activeSlideIndex + 1} de {slides.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#0284C7] font-semibold">
                Design: {activeTelemetry.overallScore}/100 ({activeTelemetry.wcagLevel})
              </span>
            </div>

            {/* Pacing Stopwatch & Step Controls */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-xs font-mono tabular-nums bg-[#F8FAFC] px-3 py-1.5 rounded-lg border border-[#E2E8F0]">
                <span className="text-slate-500">Cronômetro Oral:</span>
                <span className="font-bold text-[#0F172A]">
                  {formatTimer(rehearsalSeconds)}
                </span>
                <span className="text-slate-400">
                  / meta ~{activeTelemetry.estimatedSpeakSeconds}s
                </span>
                <button
                  type="button"
                  onClick={() => setIsTimerRunning((r) => !r)}
                  className="p-1 text-[#0284C7] hover:text-[#0369A1]"
                  title={isTimerRunning ? 'Pausar cronômetro' : 'Iniciar cronômetro'}
                >
                  {isTimerRunning ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setRehearsalSeconds(0)}
                  className="p-1 text-slate-500 hover:text-slate-800"
                  title="Zerar cronômetro"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowSpeakerNotesInSim((s) => !s)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {showSpeakerNotesInSim ? 'Ocultar Teleprompter' : 'Mostrar Teleprompter'}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={activeSlideIndex === 0}
                  onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
                  className="px-3 py-1.5 text-xs font-medium bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg disabled:opacity-40 hover:bg-slate-100 flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={activeSlideIndex === slides.length - 1}
                  onClick={() =>
                    setActiveSlideIndex((i) => Math.min(slides.length - 1, i + 1))
                  }
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-lg disabled:opacity-40 flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  Próximo
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Stage in Full Presentation Size */}
          <div className="max-w-5xl w-full mx-auto">
            <InteractiveSlideStage
              slide={activeSlide}
              isPresenting={true}
              onVotePoll={handleVotePoll}
            />
          </div>

          {/* Teleprompter Speaker Notes Deck */}
          {showSpeakerNotesInSim && (
            <div className="max-w-5xl w-full mx-auto bg-white rounded-xl border border-[#E2E8F0] p-4 flex items-start gap-3">
              <Mic className="w-4 h-4 text-[#0284C7] mt-0.5 shrink-0" />
              <div className="text-xs space-y-1">
                <div className="font-mono font-semibold text-[#0F172A]">
                  Roteiro de Oratória & Pergunta Disparadora para a Turma:
                </div>
                <p className="text-slate-600 leading-relaxed">
                  {activeSlide.speakerNotes}
                </p>
              </div>
            </div>
          )}
        </main>
      ) : (
        /* MODE B: TWO-ZONE EDUCATIONAL STUDIO & REAL-TIME DESIGN TELEMETRY */
        <main
          id="estudio"
          className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-6 space-y-6"
        >
          {/* Progressive Stage Sequencer & Workspace Actions Bar */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {slides.map((s, idx) => {
                const isActive = idx === activeSlideIndex;
                const slideReport = analyzeSlideDesign(s);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveSlideIndex(idx)}
                    className={`px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-[#F8FAFC] text-slate-700 border-[#E2E8F0] hover:border-slate-300'
                    }`}
                  >
                    <span className="font-mono font-semibold tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="max-w-[160px] truncate">{s.title}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive
                          ? 'text-sky-300'
                          : slideReport.overallScore >= 80
                            ? 'text-[#059669]'
                            : 'text-[#D97706]'
                      }`}
                    >
                      {slideReport.overallScore}pts
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAddBlankSlide}
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Novo Slide
              </button>

              <button
                type="button"
                onClick={() => setIsAIModalOpen(true)}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Criar Slide com IA
              </button>

              <button
                type="button"
                onClick={handleDuplicateSlide}
                className="p-2 text-slate-600 hover:text-slate-900 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg transition-colors"
                title="Duplicar slide atual"
              >
                <Copy className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleExportDeckJSON}
                className="p-2 text-slate-600 hover:text-slate-900 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg transition-colors"
                title="Exportar apresentação em JSON"
              >
                <Download className="w-4 h-4" />
              </button>

              {slides.length > 1 && (
                <button
                  type="button"
                  onClick={handleDeleteSlide}
                  className="p-2 text-red-600 hover:bg-red-50 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg transition-colors"
                  title="Excluir slide atual"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* TWO-ZONE SANDBOX SPLIT: 65% Left Interactive Stage & Editor / 35% Right Real-Time Design Telemetry */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT ZONE (8 Columns): Live Interactive Slide Canvas + Parameter & Content Workbench */}
            <div className="lg:col-span-8 space-y-6">
              {/* Live Interactive Slide Canvas */}
              <InteractiveSlideStage
                slide={activeSlide}
                isPresenting={false}
                onUpdateSlide={updateActiveSlide}
                onVotePoll={handleVotePoll}
              />

              {/* Slide Content, Typography & Interactivity Workbench */}
              <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-5">
                {/* Functional Segmented Tab Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-1 p-1 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                    {[
                      { id: 'content', label: '1. Conteúdo & Tópicos', icon: FileText },
                      { id: 'design', label: '2. Tipografia & Contraste', icon: Sliders },
                      { id: 'interactivity', label: '3. Widget Interativo', icon: Layers },
                      { id: 'notes', label: '4. Notas de Oratória', icon: Mic },
                    ].map((tab) => {
                      const Icon = tab.icon;
                      const isActive = activeEditorTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveEditorTab(tab.id as EditorTab)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                            isActive
                              ? 'bg-white text-[#0F172A] shadow-xs border border-[#E2E8F0]'
                              : 'text-slate-600 hover:text-[#0F172A]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    Atualização em tempo real · {activeTelemetry.wordCount} palavras
                  </span>
                </div>

                {/* TAB 1: CONTENT & BULLETS */}
                {activeEditorTab === 'content' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Chapéu da Etapa (Kicker)
                        </label>
                        <input
                          type="text"
                          value={activeSlide.kicker}
                          onChange={(e) => updateActiveSlide({ kicker: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-[#E2E8F0] focus:outline-none focus:border-[#0284C7]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Título Principal do Slide (Ideal: 4 a 9 palavras)
                        </label>
                        <input
                          type="text"
                          value={activeSlide.title}
                          onChange={(e) => updateActiveSlide({ title: e.target.value })}
                          className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-[#E2E8F0] focus:outline-none focus:border-[#0284C7]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Subtítulo Contextualizador
                      </label>
                      <input
                        type="text"
                        value={activeSlide.subtitle}
                        onChange={(e) => updateActiveSlide({ subtitle: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E2E8F0] focus:outline-none focus:border-[#0284C7]"
                      />
                    </div>

                    {/* Editable Bullet Points with word counters */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-700">
                          Tópicos de Evidência (Máximo recomendado: 14 palavras por item)
                        </label>
                        {activeSlide.bullets.length < 5 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveSlide({
                                bullets: [
                                  ...activeSlide.bullets,
                                  'Novo ponto conciso apoiando a explicação.',
                                ],
                              })
                            }
                            className="text-xs font-medium text-[#0284C7] hover:underline whitespace-nowrap shrink-0"
                          >
                            + Adicionar Tópico
                          </button>
                        )}
                      </div>

                      {activeSlide.bullets.map((b, idx) => {
                        const bWords = b.trim().split(/\s+/).filter(Boolean).length;
                        return (
                          <div key={idx} className="flex items-center gap-2">
                            <span className="text-xs font-mono font-semibold text-slate-400 w-6 shrink-0 tabular-nums">
                              0{idx + 1}.
                            </span>
                            <input
                              type="text"
                              value={b}
                              onChange={(e) => {
                                const next = [...activeSlide.bullets];
                                next[idx] = e.target.value;
                                updateActiveSlide({ bullets: next });
                              }}
                              className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#E2E8F0] focus:outline-none focus:border-[#0284C7]"
                            />
                            <span
                              className={`text-[11px] font-mono tabular-nums w-16 text-right shrink-0 ${
                                bWords > 14 ? 'text-amber-600 font-semibold' : 'text-slate-400'
                              }`}
                            >
                              {bWords} pal.
                            </span>
                            {activeSlide.bullets.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateActiveSlide({
                                    bullets: activeSlide.bullets.filter((_, i) => i !== idx),
                                  })
                                }
                                className="p-1.5 text-slate-400 hover:text-red-600 rounded-md"
                                title="Remover tópico"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Equação Científica, Reação ou Dado Quantitativo de Destaque
                      </label>
                      <input
                        type="text"
                        value={activeSlide.calloutFormulaOrFact}
                        onChange={(e) =>
                          updateActiveSlide({ calloutFormulaOrFact: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E2E8F0] focus:outline-none focus:border-[#0284C7]"
                      />
                    </div>
                  </div>
                )}

                {/* TAB 2: TYPOGRAPHY, CONTRAST PALETTES & SPATIAL LAYOUT */}
                {activeEditorTab === 'design' && (
                  <div className="space-y-5">
                    {/* Labeled Sliders with Explicit Values and Units */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="flex items-baseline justify-between mb-1.5">
                          <label
                            htmlFor="slider-title-size"
                            className="text-xs font-medium text-slate-700"
                          >
                            Tamanho do Título:
                          </label>
                          <span className="text-xs font-mono font-bold tabular-nums text-[#0284C7]">
                            {activeSlide.titleSizePx} px
                          </span>
                        </div>
                        <input
                          id="slider-title-size"
                          type="range"
                          min={18}
                          max={44}
                          step={1}
                          value={activeSlide.titleSizePx}
                          onChange={(e) =>
                            updateActiveSlide({ titleSizePx: Number(e.target.value) })
                          }
                          className="w-full accent-[#0284C7] cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                          <span>18 px</span>
                          <span>Ideal: 28–34 px</span>
                          <span>44 px</span>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="flex items-baseline justify-between mb-1.5">
                          <label
                            htmlFor="slider-body-size"
                            className="text-xs font-medium text-slate-700"
                          >
                            Tamanho do Corpo:
                          </label>
                          <span className="text-xs font-mono font-bold tabular-nums text-[#0284C7]">
                            {activeSlide.bodySizePx} px
                          </span>
                        </div>
                        <input
                          id="slider-body-size"
                          type="range"
                          min={12}
                          max={24}
                          step={1}
                          value={activeSlide.bodySizePx}
                          onChange={(e) =>
                            updateActiveSlide({ bodySizePx: Number(e.target.value) })
                          }
                          className="w-full accent-[#0284C7] cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                          <span>12 px</span>
                          <span>Mínimo: 16 px</span>
                          <span>24 px</span>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="flex items-baseline justify-between mb-1.5">
                          <label
                            htmlFor="slider-padding"
                            className="text-xs font-medium text-slate-700"
                          >
                            Margem de Respiro:
                          </label>
                          <span className="text-xs font-mono font-bold tabular-nums text-[#0284C7]">
                            {activeSlide.paddingPx} px
                          </span>
                        </div>
                        <input
                          id="slider-padding"
                          type="range"
                          min={12}
                          max={52}
                          step={4}
                          value={activeSlide.paddingPx}
                          onChange={(e) =>
                            updateActiveSlide({ paddingPx: Number(e.target.value) })
                          }
                          className="w-full accent-[#0284C7] cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                          <span>12 px</span>
                          <span>Ideal: 28–36 px</span>
                          <span>52 px</span>
                        </div>
                      </div>
                    </div>

                    {/* Curated Color Palettes with Live Contrast Preview */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-2">
                        Paleta Cromática & Teste de Contraste WCAG
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                        {CURATED_PALETTES.map((pal) => {
                          const isSelected = activeSlide.palette.id === pal.id;
                          return (
                            <button
                              key={pal.id}
                              type="button"
                              onClick={() => updateActiveSlide({ palette: pal })}
                              className={`p-3 rounded-lg border text-left transition-all ${
                                isSelected
                                  ? 'border-[#0284C7] ring-2 ring-[#0284C7]/20 bg-sky-50/30'
                                  : 'border-[#E2E8F0] hover:border-slate-300 bg-[#F8FAFC]'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 mb-2">
                                <span
                                  style={{ backgroundColor: pal.bgHex, borderColor: pal.borderHex }}
                                  className="w-4 h-4 rounded-full border"
                                />
                                <span
                                  style={{ backgroundColor: pal.textHex }}
                                  className="w-4 h-4 rounded-full"
                                />
                                <span
                                  style={{ backgroundColor: pal.accentHex }}
                                  className="w-4 h-4 rounded-full"
                                />
                              </div>
                              <div className="text-xs font-semibold text-[#0F172A] leading-tight">
                                {pal.name}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Layout & Alignment Selectors */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Arquitetura Espacial do Slide
                        </label>
                        <div className="flex items-center gap-2">
                          {[
                            { id: 'split-interactive', label: '2 Colunas (Evidência + Interação)' },
                            { id: 'stage-focus', label: 'Coluna Única Empilhada' },
                          ].map((l) => (
                            <button
                              key={l.id}
                              type="button"
                              onClick={() =>
                                updateActiveSlide({ layout: l.id as SlideLayoutMode })
                              }
                              className={`flex-1 py-2 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                                activeSlide.layout === l.id
                                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                  : 'bg-[#F8FAFC] text-slate-700 border-[#E2E8F0]'
                              }`}
                            >
                              {l.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Alinhamento do Cabeçalho
                        </label>
                        <div className="flex items-center gap-2">
                          {[
                            { id: 'left', label: 'Alinhado à Esquerda (Editorial)' },
                            { id: 'center', label: 'Centralizado' },
                          ].map((a) => (
                            <button
                              key={a.id}
                              type="button"
                              onClick={() =>
                                updateActiveSlide({
                                  alignment: a.id as 'left' | 'center',
                                })
                              }
                              className={`flex-1 py-2 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                                activeSlide.alignment === a.id
                                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                  : 'bg-[#F8FAFC] text-slate-700 border-[#E2E8F0]'
                              }`}
                            >
                              {a.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 3: INTERACTIVE WIDGET CONFIGURATION */}
                {activeEditorTab === 'interactivity' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-2">
                        Escolha o Componente de Aprendizagem Ativa do Slide
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {[
                          { id: 'simulator', label: 'Simulador Paramétrico' },
                          { id: 'quiz', label: 'Quiz Conceitual' },
                          { id: 'flashcard', label: 'Flashcards Ativos' },
                          { id: 'poll', label: 'Enquete ao Vivo' },
                          { id: 'none', label: 'Sem Interação' },
                        ].map((w) => (
                          <button
                            key={w.id}
                            type="button"
                            onClick={() =>
                              updateActiveSlide({
                                widgetType: w.id as InteractiveWidgetType,
                              })
                            }
                            className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                              activeSlide.widgetType === w.id
                                ? 'bg-[#0284C7] text-white border-[#0284C7]'
                                : 'bg-[#F8FAFC] text-slate-700 border-[#E2E8F0] hover:border-slate-300'
                            }`}
                          >
                            {w.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {activeSlide.widgetType === 'simulator' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Variável do Slider
                          </label>
                          <input
                            type="text"
                            value={activeSlide.simulator.parameterLabel}
                            onChange={(e) =>
                              updateActiveSlide({
                                simulator: {
                                  ...activeSlide.simulator,
                                  parameterLabel: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-1.5 text-xs rounded-md border border-[#E2E8F0] bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Unidade de Medida
                          </label>
                          <input
                            type="text"
                            value={activeSlide.simulator.unit}
                            onChange={(e) =>
                              updateActiveSlide({
                                simulator: {
                                  ...activeSlide.simulator,
                                  unit: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-1.5 text-xs font-mono rounded-md border border-[#E2E8F0] bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Rótulo do Resultado Calculado
                          </label>
                          <input
                            type="text"
                            value={activeSlide.simulator.outputLabel}
                            onChange={(e) =>
                              updateActiveSlide({
                                simulator: {
                                  ...activeSlide.simulator,
                                  outputLabel: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-1.5 text-xs rounded-md border border-[#E2E8F0] bg-white"
                          />
                        </div>
                      </div>
                    )}

                    {activeSlide.widgetType === 'quiz' && (
                      <div className="space-y-3 p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Pergunta do Desafio Conceitual
                          </label>
                          <input
                            type="text"
                            value={activeSlide.quiz.question}
                            onChange={(e) =>
                              updateActiveSlide({
                                quiz: {
                                  ...activeSlide.quiz,
                                  question: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-2 text-xs rounded-md border border-[#E2E8F0] bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Explicação Científica Exibida Após a Resposta
                          </label>
                          <input
                            type="text"
                            value={activeSlide.quiz.explanation}
                            onChange={(e) =>
                              updateActiveSlide({
                                quiz: {
                                  ...activeSlide.quiz,
                                  explanation: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-2 text-xs rounded-md border border-[#E2E8F0] bg-white"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 4: SPEAKER NOTES & ORATORY CUES */}
                {activeEditorTab === 'notes' && (
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-slate-700">
                      Roteiro do Apresentador (Exibido no Teleprompter durante o Modo Ensaio)
                    </label>
                    <textarea
                      rows={4}
                      value={activeSlide.speakerNotes}
                      onChange={(e) =>
                        updateActiveSlide({ speakerNotes: e.target.value })
                      }
                      placeholder="Anote aqui as perguntas para fazer à turma e o momento exato de acionar o simulador ou quiz..."
                      className="w-full p-3 text-xs leading-relaxed rounded-lg border border-[#E2E8F0] focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT ZONE (4 Columns): Real-Time Design Telemetry & AI Mentorship Deck */}
            <aside className="lg:col-span-4">
              <DesignFeedbackDeck
                slide={activeSlide}
                telemetry={activeTelemetry}
                onApplyAutoFix={handleApplyAutoFix}
                onSimulateDesignFlaw={handleSimulateDesignFlaw}
                aiCritique={aiCritiquesBySlide[activeSlide.id] || null}
                isCritiquing={isCritiquing}
                critiqueError={critiqueError}
                onRequestAICritique={handleRequestAICritique}
                onApplyAIOptimizedSlide={handleApplyAIOptimizedSlide}
              />
            </aside>
          </div>
        </main>
      )}

      {/* AI Slide Generator Modal */}
      <AISlideGeneratorModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        onGenerateSlide={handleGenerateSlideWithAI}
        isGenerating={isGeneratingSlide}
        error={generateError}
      />
    </div>
  );
}
