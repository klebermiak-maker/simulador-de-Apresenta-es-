import {
  DesignTelemetryReport,
  DiagnosticCriterion,
  SlideData,
  SlidePalette,
} from '../types/slides';

export const CURATED_PALETTES: SlidePalette[] = [
  {
    id: 'clarity-light',
    name: 'Laboratório Claro (AA+)',
    bgHex: '#F8FAFC',
    surfaceHex: '#FFFFFF',
    textHex: '#0F172A',
    mutedTextHex: '#475569',
    accentHex: '#0284C7',
    borderHex: '#E2E8F0',
  },
  {
    id: 'deep-observatory',
    name: 'Observatório Noturno (AA+)',
    bgHex: '#0F172A',
    surfaceHex: '#1E293B',
    textHex: '#F8FAFC',
    mutedTextHex: '#94A3B8',
    accentHex: '#38BDF8',
    borderHex: '#334155',
  },
  {
    id: 'botanical-paper',
    name: 'Caderno Botânico (AA+)',
    bgHex: '#F4F7F4',
    surfaceHex: '#FFFFFF',
    textHex: '#14261C',
    mutedTextHex: '#3F5A4A',
    accentHex: '#059669',
    borderHex: '#D5E2D9',
  },
  {
    id: 'high-craft-ivory',
    name: 'Editorial Marfim (AA+)',
    bgHex: '#FAF8F5',
    surfaceHex: '#FFFFFF',
    textHex: '#1C1917',
    mutedTextHex: '#57534E',
    accentHex: '#D97706',
    borderHex: '#E7E5E4',
  },
  {
    id: 'low-contrast-trap',
    name: 'Névoa Cinza (Teste de Baixo Contraste)',
    bgHex: '#E2E8F0',
    surfaceHex: '#CBD5E1',
    textHex: '#64748B',
    mutedTextHex: '#94A3B8',
    accentHex: '#94A3B8',
    borderHex: '#CBD5E1',
  },
];

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0');
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const transform = (v: number) => {
    const sRGB = v / 255;
    return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  };
  const R = transform(r);
  const G = transform(g);
  const B = transform(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export function calculateContrastRatio(hex1: string, hex2: string): number {
  const lum1 = relativeLuminance(hex1);
  const lum2 = relativeLuminance(hex2);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return Number(((brightest + 0.05) / (darkest + 0.05)).toFixed(1));
}

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function analyzeSlideDesign(slide: SlideData): DesignTelemetryReport {
  const titleWords = countWords(slide.title);
  const subtitleWords = countWords(slide.subtitle);
  const bulletWordsList = slide.bullets.map(countWords);
  const totalBulletWords = bulletWordsList.reduce((acc, n) => acc + n, 0);
  const calloutWords = countWords(slide.calloutFormulaOrFact);

  const wordCount = titleWords + subtitleWords + totalBulletWords + calloutWords;
  const avgWordsPerBullet =
    slide.bullets.length > 0
      ? Number((totalBulletWords / slide.bullets.length).toFixed(1))
      : 0;

  // Average classroom explanation pace including visual inspection
  const estimatedSpeakSeconds = Math.max(15, Math.round((wordCount / 130) * 60 + 20));

  const contrastRatio = calculateContrastRatio(slide.palette.bgHex, slide.palette.textHex);
  const wcagLevel: DesignTelemetryReport['wcagLevel'] =
    contrastRatio >= 7
      ? 'AAA'
      : contrastRatio >= 4.5
        ? 'AA'
        : contrastRatio >= 3
          ? 'AA Large'
          : 'Falha';

  const hierarchyRatio = Number((slide.titleSizePx / Math.max(10, slide.bodySizePx)).toFixed(2));

  const criteria: DiagnosticCriterion[] = [];

  // 1. WCAG Contrast Criterion
  let contrastPoints = 25;
  if (contrastRatio >= 7) {
    criteria.push({
      id: 'contrast',
      category: 'Contraste WCAG',
      title: 'Legibilidade Cromática em Projetor',
      measuredValue: `${contrastRatio}:1 (${wcagLevel})`,
      targetRange: '≥ 4.5:1 (Ideal ≥ 7.0:1)',
      severity: 'nominal',
      statusLabel: '● NOMINAL',
      advice: 'Excelente contraste entre fundo e tipografia; visível mesmo em salas iluminadas.',
    });
  } else if (contrastRatio >= 4.5) {
    contrastPoints = 20;
    criteria.push({
      id: 'contrast',
      category: 'Contraste WCAG',
      title: 'Legibilidade Cromática em Projetor',
      measuredValue: `${contrastRatio}:1 (${wcagLevel})`,
      targetRange: '≥ 4.5:1',
      severity: 'nominal',
      statusLabel: '● NOMINAL',
      advice: 'Atende ao padrão WCAG AA. Para projetores escolares antigos, o nível AAA (7:1) é ainda mais seguro.',
    });
  } else {
    contrastPoints = 6;
    criteria.push({
      id: 'contrast',
      category: 'Contraste WCAG',
      title: 'Contraste Insuficiente para Sala de Aula',
      measuredValue: `${contrastRatio}:1 (${wcagLevel})`,
      targetRange: '≥ 4.5:1',
      severity: 'critical',
      statusLabel: '■ CRÍTICO',
      advice: 'Alunos no fundo da sala não conseguirão ler o texto. Aplique uma paleta de alto contraste.',
      autoFixType: 'fix-contrast',
      autoFixLabel: 'Restaurar Contraste AAA',
    });
  }

  // 2. Cognitive Load & Mayer's Redundancy Principle
  let cognitivePoints = 25;
  const maxBulletWords = Math.max(0, ...bulletWordsList);
  if (wordCount <= 48 && maxBulletWords <= 14 && slide.bullets.length <= 4) {
    criteria.push({
      id: 'cognitive',
      category: 'Carga Cognitiva',
      title: 'Densidade Verbal & Princípio de Mayer',
      measuredValue: `${wordCount} palavras (${avgWordsPerBullet}/tópico)`,
      targetRange: '18–48 palavras · ≤ 14/tópico',
      severity: 'nominal',
      statusLabel: '● NOMINAL',
      advice: 'Densidade enxuta! A turma consegue ouvir sua explicação sem competir com uma parede de texto.',
    });
  } else if (wordCount <= 65) {
    cognitivePoints = 15;
    criteria.push({
      id: 'cognitive',
      category: 'Carga Cognitiva',
      title: 'Tópicos Longos (Risco de Leitura Passiva)',
      measuredValue: `${wordCount} palavras (máx ${maxBulletWords}/tópico)`,
      targetRange: '≤ 48 palavras · ≤ 14/tópico',
      severity: 'warning',
      statusLabel: '▲ ATENÇÃO',
      advice: 'Sintetize frases longas em conceitos-chave e transfira detalhes para as Notas do Apresentador.',
      autoFixType: 'fix-word-density',
      autoFixLabel: 'Sintetizar Tópicos Longos',
    });
  } else {
    cognitivePoints = 5;
    criteria.push({
      id: 'cognitive',
      category: 'Carga Cognitiva',
      title: 'Sobrecarga Cognitiva (Parede de Texto)',
      measuredValue: `${wordCount} palavras no slide`,
      targetRange: '≤ 48 palavras',
      severity: 'critical',
      statusLabel: '■ CRÍTICO',
      advice: 'Excesso de texto faz a audiência ler em silêncio e ignorar a fala do apresentador.',
      autoFixType: 'fix-word-density',
      autoFixLabel: 'Enxugar Texto Automaticamente',
    });
  }

  // 3. Typographic Hierarchy & Projection Scale
  let hierarchyPoints = 20;
  if (slide.bodySizePx < 15) {
    hierarchyPoints = 7;
    criteria.push({
      id: 'hierarchy',
      category: 'Hierarquia Visual',
      title: 'Corpo de Texto Pequeno para Projeção',
      measuredValue: `Corpo ${slide.bodySizePx}px · Escala ${hierarchyRatio}x`,
      targetRange: 'Corpo ≥ 16px · Escala 1.6x–2.3x',
      severity: 'critical',
      statusLabel: '■ CRÍTICO',
      advice: 'Fontes menores que 15px ficam ilegíveis a mais de 3 metros da tela.',
      autoFixType: 'fix-body-legibility',
      autoFixLabel: 'Ajustar Corpo para 17px',
    });
  } else if (hierarchyRatio < 1.5 || hierarchyRatio > 2.6) {
    hierarchyPoints = 12;
    criteria.push({
      id: 'hierarchy',
      category: 'Hierarquia Visual',
      title: 'Desequilíbrio entre Título e Corpo',
      measuredValue: `Escala ${hierarchyRatio}x (${slide.titleSizePx}px / ${slide.bodySizePx}px)`,
      targetRange: '1.6x a 2.3x',
      severity: 'warning',
      statusLabel: '▲ ATENÇÃO',
      advice:
        hierarchyRatio < 1.5
          ? 'O título está muito próximo do tamanho do texto, enfraquecendo a âncora focal.'
          : 'O título está desproporcional ao corpo. Equilibre para a proporção áurea (≈ 1.85x).',
      autoFixType: 'fix-hierarchy',
      autoFixLabel: 'Calibrar Escala Tipográfica (1.85x)',
    });
  } else {
    criteria.push({
      id: 'hierarchy',
      category: 'Hierarquia Visual',
      title: 'Proporção Tipográfica & Escala Focal',
      measuredValue: `Escala ${hierarchyRatio}x (${slide.titleSizePx}px / ${slide.bodySizePx}px)`,
      targetRange: '1.6x a 2.3x',
      severity: 'nominal',
      statusLabel: '● NOMINAL',
      advice: 'Hierarquia visual clara entre título principal, subtítulo e evidências.',
    });
  }

  // 4. Spatial Math & Whitespace Margin
  let whitespacePoints = 15;
  if (slide.paddingPx >= 24 && slide.paddingPx <= 48) {
    criteria.push({
      id: 'whitespace',
      category: 'Margem & Respiro',
      title: 'Respiro Espacial & Margem Interna',
      measuredValue: `${slide.paddingPx}px de margem`,
      targetRange: '24px a 44px',
      severity: 'nominal',
      statusLabel: '● NOMINAL',
      advice: 'Margens generosas evitam que o conteúdo pareça comprimido nas bordas do quadro.',
    });
  } else {
    whitespacePoints = 7;
    criteria.push({
      id: 'whitespace',
      category: 'Margem & Respiro',
      title: 'Margem Periférica Apertada',
      measuredValue: `${slide.paddingPx}px de margem`,
      targetRange: '24px a 44px',
      severity: 'warning',
      statusLabel: '▲ ATENÇÃO',
      advice: 'Aumente o espaçamento interno (padding ≥ 28px) para valorizar a composição.',
      autoFixType: 'fix-whitespace',
      autoFixLabel: 'Aplicar Margem de 32px',
    });
  }

  // 5. Active Learning & Interactivity Pedagogical Value
  let interactivityPoints = 15;
  if (slide.widgetType !== 'none') {
    const widgetLabelMap = {
      simulator: 'Simulador Paramétrico',
      quiz: 'Verificação Conceitual (Quiz)',
      flashcard: 'Cartões de Revisão Ativa',
      poll: 'Enquete de Debate ao Vivo',
      none: 'Nenhum',
    };
    criteria.push({
      id: 'interactivity',
      category: 'Engajamento Ativo',
      title: 'Componente de Aprendizagem Ativa',
      measuredValue: widgetLabelMap[slide.widgetType],
      targetRange: '1 Interação por Etapa',
      severity: 'nominal',
      statusLabel: '● NOMINAL',
      advice: 'O slide convida a turma a experimentar variáveis ou responder perguntas em tempo real.',
    });
  } else {
    interactivityPoints = 4;
    criteria.push({
      id: 'interactivity',
      category: 'Engajamento Ativo',
      title: 'Slide Passivo (Sem Interação da Turma)',
      measuredValue: 'Apenas Expositivo',
      targetRange: 'Quiz, Simulador ou Flashcard',
      severity: 'warning',
      statusLabel: '▲ ATENÇÃO',
      advice: 'Adicione um Simulador, Quiz ou Enquete para transformar ouvintes passivos em participantes.',
      autoFixType: 'enable-interactivity',
      autoFixLabel: 'Ativar Simulador Interativo',
    });
  }

  const overallScore = Math.min(
    100,
    Math.max(10, contrastPoints + cognitivePoints + hierarchyPoints + whitespacePoints + interactivityPoints)
  );

  const gradeLabel =
    overallScore >= 90
      ? 'Excelência Editorial & Didática'
      : overallScore >= 75
        ? 'Bom Equilíbrio Visual'
        : overallScore >= 55
          ? 'Requer Ajustes de Legibilidade'
          : 'Crítico — Corrija Contraste e Texto';

  return {
    overallScore,
    gradeLabel,
    wordCount,
    avgWordsPerBullet,
    estimatedSpeakSeconds,
    contrastRatio,
    wcagLevel,
    hierarchyRatio,
    whitespaceScore: Math.round((whitespacePoints / 15) * 100),
    interactivityScore: Math.round((interactivityPoints / 15) * 100),
    criteria,
  };
}
