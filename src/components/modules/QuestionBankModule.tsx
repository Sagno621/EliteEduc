import React, { useState } from 'react';
import {
  Sparkles,
  Printer,
  Copy,
  Check,
  Search,
  Plus,
  Trash2,
  Edit3,
  BookOpen,
  AlertCircle,
  FileText,
  RefreshCw,
  Send,
} from 'lucide-react';

export interface QuestionItem {
  id: string;
  question: string;
  solution: string;
}

export const QuestionBankModule: React.FC = () => {
  // Config & Search State
  const [subject, setSubject] = useState<string>('Physique-Chimie');
  const [level, setLevel] = useState('Terminale Sciences Mathématiques (TSM)');
  const [customPrompt, setCustomPrompt] = useState('');
  const [questionCount, setQuestionCount] = useState(5);
  const [difficulty, setDifficulty] = useState('Niveau Baccalauréat Unique');

  // Manual / AI Mode state
  const [inputMode, setInputMode] = useState<'ai_search' | 'manual'>('ai_search');

  // Questions State (Completely empty initially)
  const [questionList, setQuestionList] = useState<QuestionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSolutions, setShowSolutions] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  // Manual creation single item
  const [manualQuestion, setManualQuestion] = useState('');
  const [manualSolution, setManualSolution] = useState('');

  // AI Search & Generation Call
  const handleAISearchAndGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/gemini/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          level,
          topic: customPrompt,
          customPrompt,
          questionCount,
          difficulty,
        }),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de la recherche et génération par l'IA Gemini");
      }

      const data = await response.json();
      if (data.questions && Array.isArray(data.questions)) {
        const newItems: QuestionItem[] = data.questions.map((q: string, i: number) => ({
          id: `q-${Date.now()}-${i}`,
          question: q,
          solution: data.solutions?.[i] || '',
        }));

        setQuestionList(newItems);
      } else {
        throw new Error('Format de réponse invalide reçu du serveur.');
      }
    } catch (err: any) {
      setError(err.message || 'Impossible de se connecter au service IA Gemini.');
    } finally {
      setLoading(false);
    }
  };

  // Add Manual Question
  const handleAddManualQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualQuestion.trim()) return;

    const newItem: QuestionItem = {
      id: `q-manual-${Date.now()}`,
      question: manualQuestion.trim(),
      solution: manualSolution.trim(),
    };

    setQuestionList([...questionList, newItem]);
    setManualQuestion('');
    setManualSolution('');
  };

  // Delete Item
  const handleDeleteQuestion = (id: string) => {
    setQuestionList(questionList.filter((item) => item.id !== id));
  };

  // Edit Item in-place
  const handleUpdateQuestion = (id: string, updatedQuestion: string, updatedSolution: string) => {
    setQuestionList(
      questionList.map((item) =>
        item.id === id ? { ...item, question: updatedQuestion, solution: updatedSolution } : item
      )
    );
  };

  // Copy Exam Content
  const handleCopy = () => {
    const text = questionList
      .map((q, i) => `Question ${i + 1} : ${q.question}${q.solution ? `\nCorrigé : ${q.solution}` : ''}`)
      .join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Empty everything completely
  const handleClearAll = () => {
    if (window.confirm('Voulez-vous réinitialiser et vider toutes les questions saisies ?')) {
      setQuestionList([]);
      setCustomPrompt('');
      setError('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-teal-800 via-emerald-800 to-slate-900 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
        <div>
          <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles size={16} /> Banque de Sujets & Recherche IA • MENA-ETFP Guinée
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Banque de Sujets d'Évaluation
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 max-w-2xl">
            Saisissez votre propre contenu ou thèmes de recherche, et laissez l'IA générer ou compléter vos épreuves d'évaluation officielles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {questionList.length > 0 && (
            <button
              onClick={handleClearAll}
              className="px-3.5 py-2 bg-red-800/60 hover:bg-red-800 text-white text-xs font-bold rounded-xl border border-red-500/30 transition flex items-center gap-1.5"
            >
              <Trash2 size={14} /> Vider la Banque
            </button>
          )}
        </div>
      </div>

      {/* Mode Switcher & Form Section */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 no-print">
        {/* Toggle Mode */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 flex-wrap gap-3">
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setInputMode('ai_search')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                inputMode === 'ai_search'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Sparkles size={15} /> Saisie de Recherche & Génération IA
            </button>
            <button
              onClick={() => setInputMode('manual')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                inputMode === 'manual'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Edit3 size={15} /> Saisie Directe Manuelle
            </button>
          </div>

          <span className="text-xs text-slate-400 font-medium italic">
            {questionList.length === 0
              ? 'Banque actuellement vierge (0 question)'
              : `${questionList.length} question(s) dans le sujet`}
          </span>
        </div>

        {/* Global Metadata Settings */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Matière / Discipline *
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="ex: Physique, Chimie, Mathématiques, ECM..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Niveau / Classe *
            </label>
            <input
              type="text"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              placeholder="ex: Terminale SM, 10ème Année BEPC..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Nombre de questions à générer
            </label>
            <select
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-slate-100"
            >
              <option value={3}>3 Questions</option>
              <option value={5}>5 Questions</option>
              <option value={8}>8 Questions</option>
              <option value={10}>10 Questions</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Exigence Pédagogique
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="Niveau Baccalauréat Unique">Baccalauréat Unique (BAC)</option>
              <option value="Niveau BEPC Brevet">Brevet (BEPC 10ème)</option>
              <option value="Niveau Contrôle Continu">Contrôle Continu / Composition</option>
              <option value="Consolidation / Remédiation">Consolidation / Remédiation</option>
            </select>
          </div>
        </div>

        {/* AI Search Mode Input */}
        {inputMode === 'ai_search' && (
          <form onSubmit={handleAISearchAndGenerate} className="space-y-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Search size={14} className="text-emerald-600" />
                Saisissez votre thème, vos notions de recherche ou instructions pour l'IA *
              </label>
              <textarea
                rows={3}
                required
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Tapez vos idées, notions ou questions de départ (ex: 'Équations différentielles du 2nd ordre et calcul d'intégrales', 'Cinétique chimique, réaction d'estérification', 'Mécanique de Newton et champ de pesanteur')..."
                className="w-full p-3.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle size={16} /> {error}
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={loading || !customPrompt.trim()}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-xs rounded-xl shadow-lg transition flex items-center gap-2 active:scale-95"
              >
                <Sparkles size={16} />
                {loading ? 'Recherche & Génération IA en cours...' : "Lancer la recherche & Générer le sujet"}
              </button>
            </div>
          </form>
        )}

        {/* Manual Direct Entry Input */}
        {inputMode === 'manual' && (
          <form onSubmit={handleAddManualQuestion} className="space-y-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Plus size={15} className="text-emerald-600" /> Saisir Manuellement une Question
            </h4>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                Énoncé de la question *
              </label>
              <textarea
                rows={2}
                required
                value={manualQuestion}
                onChange={(e) => setManualQuestion(e.target.value)}
                placeholder="Rédigez ici l'énoncé de la question..."
                className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                Corrigé / Élément de réponse (optionnel)
              </label>
              <input
                type="text"
                value={manualSolution}
                onChange={(e) => setManualSolution(e.target.value)}
                placeholder="Corrigé indicatif ou formule de résolution..."
                className="w-full px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5"
              >
                <Plus size={14} /> Ajouter au Sujet
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Main Printable Exam Sheet */}
      {questionList.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between no-print">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText size={18} className="text-emerald-600" />
              Épreuve Générée / Saisie ({questionList.length} question(s))
            </h3>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setShowSolutions(!showSolutions)}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl"
              >
                {showSolutions ? 'Cacher le Corrigé' : 'Afficher le Corrigé'}
              </button>
              <button
                onClick={handleCopy}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl flex items-center gap-1"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copié !' : 'Copier'}
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5"
              >
                <Printer size={14} /> Imprimer l'Épreuve A4
              </button>
            </div>
          </div>

          {/* Printable Exam Card */}
          <div className="p-8 rounded-2xl bg-white text-slate-900 border border-slate-300 shadow-xl space-y-6 max-w-3xl mx-auto">
            {/* Header */}
            <div className="border-b-2 border-emerald-800 pb-3 text-center space-y-1">
              <h4 className="text-[11px] font-extrabold uppercase text-slate-600 tracking-wider">
                RÉPUBLIQUE DE GUINÉE — MENA-ETFP
              </h4>
              <h1 className="text-base font-black text-emerald-900 uppercase">
                ÉPREUVE DE {subject.toUpperCase() || 'EVALUATION'}
              </h1>
              <p className="text-xs font-bold text-slate-700">
                Niveau : {level || 'Non spécifié'} • Durée : 2 Heures • Exigence : {difficulty}
              </p>
            </div>

            {/* Questions List */}
            <div className="space-y-4 text-xs leading-relaxed">
              {questionList.map((qItem, i) => (
                <div key={qItem.id} className="p-3 rounded-xl hover:bg-slate-50 transition border border-transparent hover:border-slate-200 group relative">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 flex-1">
                      <p className="font-semibold text-slate-900 text-sm">
                        <span className="font-bold text-emerald-800">Question {i + 1} :</span>{' '}
                        {qItem.question}
                      </p>

                      {showSolutions && qItem.solution && (
                        <div className="mt-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 italic font-medium">
                          <strong>Éléments de réponse / Corrigé :</strong> {qItem.solution}
                        </div>
                      )}
                    </div>

                    {/* Delete button (no-print) */}
                    <button
                      onClick={() => handleDeleteQuestion(qItem.id)}
                      className="no-print p-1 text-slate-300 hover:text-red-600 opacity-0 group-hover:opacity-100 transition"
                      title="Supprimer la question"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="pt-6 border-t border-slate-200 flex justify-between text-[10px] text-slate-500 italic">
              <span>Épreuve préparée & validée par la Direction / Censeur Général</span>
              <span>« Bonne chance aux candidats »</span>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 shadow-sm space-y-3">
          <BookOpen size={40} className="mx-auto text-slate-400" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Aucun sujet ou question saisi pour le moment
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Veuillez saisir votre thème de recherche ci-dessus pour laisser l'IA générer vos questions, ou basculez en mode <strong>Saisie Manuelle</strong> pour taper directement vos énoncés.
          </p>
        </div>
      )}
    </div>
  );
};
