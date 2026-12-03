import React, { useState } from 'react';
import { Sparkles, X, RefreshCw, Sliders, HelpCircle, Layers, BarChart3 } from 'lucide-react';
import { InteractiveWidgetType } from '../types/slides';

interface AISlideGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerateSlide: (params: {
    topic: string;
    subjectArea: string;
    gradeLevel: string;
    widgetType: InteractiveWidgetType;
    visualTheme: string;
  }) => Promise<void>;
  isGenerating: boolean;
  error: string | null;
}

const PRESET_TOPICS = [
  {
    label: 'Efeito Bohr e Afinidade da Hemoglobina pelo Oxigênio',
    subject: 'Biologia & Fisiologia',
    widget: 'simulator' as InteractiveWidgetType,
  },
  {
    label: 'Transporte no Xilema e Floema (Teoria da Coesão-Tensão)',
    subject: 'Botânica & Biologia Celular',
    widget: 'quiz' as InteractiveWidgetType,
  },
  {
    label: 'Proporção Áurea e Sequência de Fibonacci na Arquitetura',
    subject: 'Matemática & Geometria',
    widget: 'simulator' as InteractiveWidgetType,
  },
  {
    label: 'Ética em Inteligência Artificial e Viés Algorítmico',
    subject: 'Tecnologia & Sociedade',
    widget: 'poll' as InteractiveWidgetType,
  },
];

export const AISlideGeneratorModal: React.FC<AISlideGeneratorModalProps> = ({
  isOpen,
  onClose,
  onGenerateSlide,
  isGenerating,
  error,
}) => {
  const [topic, setTopic] = useState('');
  const [subjectArea, setSubjectArea] = useState('Ciências da Natureza & Tecnologia');
  const [gradeLevel, setGradeLevel] = useState('Ensino Médio');
  const [widgetType, setWidgetType] = useState<InteractiveWidgetType>('simulator');
  const [visualTheme, setVisualTheme] = useState('clarity-light');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    await onGenerateSlide({
      topic: topic.trim(),
      subjectArea,
      gradeLevel,
      widgetType,
      visualTheme,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-[#E2E8F0] max-w-xl w-full p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
          <div>
            <span className="text-xs font-mono text-[#0284C7] font-semibold">
              Assistente Pedagógico Gemini
            </span>
            <h3 className="text-xl font-display font-bold text-[#0F172A]">
              Gerar Novo Slide Interativo com IA
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
            aria-label="Fechar janela"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Tema ou Pergunta Central do Slide
            </label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Ex: Como o pH sanguíneo altera a liberação de oxigênio (Efeito Bohr)"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E8F0] focus:outline-none focus:border-[#0284C7] text-[#0F172A]"
            />
          </div>

          {/* Quick Inspirations */}
          <div>
            <span className="block text-xs text-slate-500 mb-1.5">
              Sugestões rápidas de temas de aula:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PRESET_TOPICS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setTopic(preset.label);
                    setSubjectArea(preset.subject);
                    setWidgetType(preset.widget);
                  }}
                  className="text-left p-2.5 rounded-lg border border-[#E2E8F0] hover:border-[#0284C7] bg-[#F8FAFC] text-xs transition-colors"
                >
                  <div className="font-medium text-[#0F172A] line-clamp-1">
                    {preset.label}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                    {preset.subject}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Disciplina / Área
              </label>
              <input
                type="text"
                value={subjectArea}
                onChange={(e) => setSubjectArea(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E2E8F0] focus:outline-none focus:border-[#0284C7]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nível da Turma
              </label>
              <select
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E2E8F0] bg-white focus:outline-none focus:border-[#0284C7]"
              >
                <option value="Ensino Fundamental II">Ensino Fundamental II</option>
                <option value="Ensino Médio">Ensino Médio</option>
                <option value="Ensino Técnico / Pré-Vestibular">Ensino Técnico / Pré-Vestibular</option>
                <option value="Ensino Superior">Ensino Superior</option>
              </select>
            </div>
          </div>

          {/* Interactive Widget Type Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Mecânica Interativa do Slide
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'simulator', label: 'Simulador', icon: Sliders },
                { id: 'quiz', label: 'Quiz Ativo', icon: HelpCircle },
                { id: 'flashcard', label: 'Flashcards', icon: Layers },
                { id: 'poll', label: 'Enquete', icon: BarChart3 },
              ].map((item) => {
                const Icon = item.icon;
                const active = widgetType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setWidgetType(item.id as InteractiveWidgetType)}
                    className={`p-2.5 rounded-lg border text-xs font-medium flex flex-col items-center gap-1.5 transition-colors ${
                      active
                        ? 'bg-[#0284C7] text-white border-[#0284C7]'
                        : 'bg-[#F8FAFC] text-slate-700 border-[#E2E8F0] hover:border-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isGenerating || !topic.trim()}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Construindo Slide Interativo...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Gerar Slide com IA
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
