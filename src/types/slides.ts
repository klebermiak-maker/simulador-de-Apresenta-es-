export type InteractiveWidgetType = 'simulator' | 'quiz' | 'flashcard' | 'poll' | 'none';

export type SlideLayoutMode = 'split-interactive' | 'stage-focus' | 'comparative-columns';

export interface QuizConfig {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SimulatorConfig {
  parameterLabel: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  outputLabel: string;
  outputUnit: string;
  multiplier: number;
  baseOffset: number;
  formulaDisplay: string;
  lowStateText: string;
  nominalStateText: string;
  highStateText: string;
}

export interface FlashcardItem {
  front: string;
  back: string;
}

export interface PollConfig {
  question: string;
  options: string[];
  votes: number[];
}

export interface SlidePalette {
  id: string;
  name: string;
  bgHex: string;
  surfaceHex: string;
  textHex: string;
  mutedTextHex: string;
  accentHex: string;
  borderHex: string;
}

export interface SlideData {
  id: string;
  stageNumber: number;
  kicker: string;
  title: string;
  subtitle: string;
  bullets: string[];
  calloutFormulaOrFact: string;
  speakerNotes: string;
  imageUrl?: string;
  imageCaption?: string;
  layout: SlideLayoutMode;
  palette: SlidePalette;
  titleSizePx: number;
  bodySizePx: number;
  paddingPx: number;
  alignment: 'left' | 'center';
  widgetType: InteractiveWidgetType;
  quiz: QuizConfig;
  simulator: SimulatorConfig;
  flashcards: FlashcardItem[];
  poll: PollConfig;
}

export type DiagnosticSeverity = 'nominal' | 'warning' | 'critical';

export type AutoFixActionType =
  | 'fix-contrast'
  | 'fix-hierarchy'
  | 'fix-body-legibility'
  | 'fix-word-density'
  | 'fix-whitespace'
  | 'enable-interactivity';

export interface DiagnosticCriterion {
  id: string;
  category: 'Contraste WCAG' | 'Carga Cognitiva' | 'Hierarquia Visual' | 'Margem & Respiro' | 'Engajamento Ativo';
  title: string;
  measuredValue: string;
  targetRange: string;
  severity: DiagnosticSeverity;
  statusLabel: '● NOMINAL' | '▲ ATENÇÃO' | '■ CRÍTICO';
  advice: string;
  autoFixType?: AutoFixActionType;
  autoFixLabel?: string;
}

export interface DesignTelemetryReport {
  overallScore: number;
  gradeLabel: string;
  wordCount: number;
  avgWordsPerBullet: number;
  estimatedSpeakSeconds: number;
  contrastRatio: number;
  wcagLevel: 'AAA' | 'AA' | 'AA Large' | 'Falha';
  hierarchyRatio: number;
  whitespaceScore: number;
  interactivityScore: number;
  criteria: DiagnosticCriterion[];
}

export interface AICritiqueResponse {
  summaryVerdict: string;
  visualCritique: string;
  pedagogicalCritique: string;
  pacingTip: string;
  optimizedVersion: {
    title: string;
    subtitle: string;
    bullets: string[];
    calloutFormulaOrFact: string;
    recommendedTitleSizePx: number;
    recommendedBodySizePx: number;
  };
}
