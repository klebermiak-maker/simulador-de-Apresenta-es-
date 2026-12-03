import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada no servidor.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '5mb' }));

  // Endpoint 1: Generate an interactive educational slide or mini-sequence with AI
  app.post('/api/ai/generate-slide', async (req, res) => {
    try {
      const { topic, subjectArea, gradeLevel, widgetType, visualTheme } = req.body;
      if (!topic || typeof topic !== 'string') {
        res.status(400).json({ error: 'Informe um tema válido para gerar o slide.' });
        return;
      }

      const ai = getAiClient();
      const prompt = `Crie um slide educacional altamente engajador e interativo em Português (Brasil) para uma apresentação escolar/acadêmica.
Tema solicitado pelo aluno: "${topic}"
Disciplina / Área: "${subjectArea || 'Ciências e Tecnologia'}"
Nível de ensino: "${gradeLevel || 'Ensino Médio / Universitário'}"
Tipo de componente interativo obrigatório no slide: "${widgetType || 'simulator'}" (opções válidas: "quiz", "simulator", "flashcard", "poll")
Tema visual preferido: "${visualTheme || 'clarity-light'}"

Regras pedagógicas e de design de slides (Mayer's Multimedia Learning & WCAG):
- O título deve ser claro, expressivo e conter entre 4 e 9 palavras.
- O subtítulo deve contextualizar o conceito em 1 frase enxuta.
- Liste exatamente 3 pontos-chave (bullets) concisos (máximo 12 palavras por ponto, evitando sobrecarga cognitiva).
- Crie notas do apresentador (speakerNotes) orientando o aluno sobre como explicar o slide oralmente em 45 segundos.
- Configure o objeto interativo (widget) com dados reais do tema:
  - Se widgetType for "quiz": crie uma pergunta conceitual instigante, 3 alternativas plausíveis, o índice correto (0, 1 ou 2) e uma explicação científica do porquê.
  - Se widgetType for "simulator": defina uma variável controlável por slider (parameterLabel, unit, min, max, defaultValue, formulaDisplay) e como o resultado (outputLabel, outputUnit, multiplier, baseOffset, lowStateText, nominalStateText, highStateText) reage dinamicamente.
  - Se widgetType for "flashcard": crie 2 cartões de revisão ativa com frente (pergunta/conceito) e verso (resposta sintetizada).
  - Se widgetType for "poll": crie uma pergunta de debate em sala com 3 opções para votação ao vivo da turma.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'Você é um especialista em design instrucional, comunicação científica e apresentações acadêmicas interativas. Sempre responda em JSON válido seguindo o schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Título principal do slide (4 a 9 palavras).' },
              subtitle: { type: Type.STRING, description: 'Subtítulo explicativo conciso.' },
              kicker: { type: Type.STRING, description: 'Rótulo curto da seção ou etapa (ex: Etapa 02 · Termodinâmica).' },
              bullets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Lista com 3 pontos-chave enxutos (máximo 12 palavras cada).',
              },
              calloutFormulaOrFact: {
                type: Type.STRING,
                description: 'Fórmula matemática, reação química ou dado quantitativo central com unidade.',
              },
              speakerNotes: {
                type: Type.STRING,
                description: 'Roteiro de fala de 45 segundos com dicas de entonação para o estudante.',
              },
              quiz: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
              simulator: {
                type: Type.OBJECT,
                properties: {
                  parameterLabel: { type: Type.STRING },
                  unit: { type: Type.STRING },
                  min: { type: Type.NUMBER },
                  max: { type: Type.NUMBER },
                  step: { type: Type.NUMBER },
                  defaultValue: { type: Type.NUMBER },
                  outputLabel: { type: Type.STRING },
                  outputUnit: { type: Type.STRING },
                  multiplier: { type: Type.NUMBER },
                  baseOffset: { type: Type.NUMBER },
                  formulaDisplay: { type: Type.STRING },
                  lowStateText: { type: Type.STRING },
                  nominalStateText: { type: Type.STRING },
                  highStateText: { type: Type.STRING },
                },
                required: [
                  'parameterLabel',
                  'unit',
                  'min',
                  'max',
                  'step',
                  'defaultValue',
                  'outputLabel',
                  'outputUnit',
                  'multiplier',
                  'baseOffset',
                  'formulaDisplay',
                  'lowStateText',
                  'nominalStateText',
                  'highStateText',
                ],
              },
              flashcards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    front: { type: Type.STRING },
                    back: { type: Type.STRING },
                  },
                  required: ['front', 'back'],
                },
              },
              poll: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['question', 'options'],
              },
            },
            required: [
              'title',
              'subtitle',
              'kicker',
              'bullets',
              'calloutFormulaOrFact',
              'speakerNotes',
              'quiz',
              'simulator',
              'flashcards',
              'poll',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error: any) {
      console.error('Erro em /api/ai/generate-slide:', error);
      res.status(error?.status || 500).json({
        error:
          error?.message ||
          'Falha ao consultar o motor Gemini. Verifique a chave de API em Settings > Secrets.',
      });
    }
  });

  // Endpoint 2: Deep AI Pedagogical & Design Critique + Auto-Fix suggestions
  app.post('/api/ai/critique-slide', async (req, res) => {
    try {
      const { slide, metrics } = req.body;
      if (!slide) {
        res.status(400).json({ error: 'Dados do slide ausentes.' });
        return;
      }

      const ai = getAiClient();
      const prompt = `Analise este slide criado por um estudante e forneça feedback construtivo de design visual, carga cognitiva e didática interativa, além de uma versão otimizada pronta para aplicar com 1 clique.

Dados atuais do slide:
Título: "${slide.title}"
Subtítulo: "${slide.subtitle}"
Pontos (Bullets): ${JSON.stringify(slide.bullets)}
Fórmula / Destaque: "${slide.calloutFormulaOrFact}"
Tipo de Interatividade ativa: "${slide.widgetType}"
Tamanho da fonte do título: ${slide.titleSizePx}px
Tamanho da fonte do corpo: ${slide.bodySizePx}px
Alinhamento: ${slide.alignment}

Métricas calculadas pelo motor em tempo real:
- Contagem total de palavras no slide: ${metrics?.wordCount ?? 0} palavras (ideal <= 45)
- Razão de contraste WCAG: ${metrics?.contrastRatio ?? 12}:1
- Proporção de hierarquia Título/Corpo: ${metrics?.hierarchyRatio ?? 1.8}x (ideal >= 1.6x)
- Pontuação de Design em Tempo Real: ${metrics?.overallScore ?? 80}/100

Retorne:
1. "summaryVerdict": diagnóstico direto em 1 frase encorajadora e técnica.
2. "visualCritique": recomendação específica sobre tipografia, contraste, espaçamento ou densidade visual.
3. "pedagogicalCritique": recomendação sobre como usar o elemento interativo (${slide.widgetType}) para engajar a turma.
4. "pacingTip": dica de oratória e ritmo de apresentação para o aluno.
5. "optimizedVersion": versão enxuta e aprimorada do título, subtítulo, 3 bullets concisos (máx. 10 palavras cada) e calloutFormulaOrFact para corrigir qualquer excesso de texto ou falta de clareza.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'Você é um mentor de design de apresentações acadêmicas e didática visual. Responda em Português do Brasil em formato JSON.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summaryVerdict: { type: Type.STRING },
              visualCritique: { type: Type.STRING },
              pedagogicalCritique: { type: Type.STRING },
              pacingTip: { type: Type.STRING },
              optimizedVersion: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  subtitle: { type: Type.STRING },
                  bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                  calloutFormulaOrFact: { type: Type.STRING },
                  recommendedTitleSizePx: { type: Type.INTEGER },
                  recommendedBodySizePx: { type: Type.INTEGER },
                },
                required: [
                  'title',
                  'subtitle',
                  'bullets',
                  'calloutFormulaOrFact',
                  'recommendedTitleSizePx',
                  'recommendedBodySizePx',
                ],
              },
            },
            required: [
              'summaryVerdict',
              'visualCritique',
              'pedagogicalCritique',
              'pacingTip',
              'optimizedVersion',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error: any) {
      console.error('Erro em /api/ai/critique-slide:', error);
      res.status(error?.status || 500).json({
        error:
          error?.message ||
          'Não foi possível gerar a mentoria de IA no momento. Verifique Settings > Secrets.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Atelier Slides server running on http://localhost:${PORT}`);
  });
}

startServer();
