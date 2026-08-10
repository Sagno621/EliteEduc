import React, { useState } from 'react';
import { CurriculumChapter, SchoolClass } from '../../types';
import { Storage } from '../../utils/storage';
import { BookOpen, Plus, Trash2, CheckCircle2, Clock, Calendar } from 'lucide-react';

interface CurriculumModuleProps {
  curriculum: CurriculumChapter[];
  classes: SchoolClass[];
  activeClassId: string;
  onCurriculumChange: (updated: CurriculumChapter[]) => void;
}

export const CurriculumModule: React.FC<CurriculumModuleProps> = ({
  curriculum,
  classes,
  activeClassId,
  onCurriculumChange,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newChap, setNewChap] = useState<Partial<CurriculumChapter>>({
    subject: 'Physique',
    progress: 100,
    status: 'Terminé',
  });

  const filtered = activeClassId
    ? curriculum.filter((c) => c.classId === activeClassId)
    : curriculum;

  const handleSaveChapter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChap.title) return;

    const created: CurriculumChapter = {
      id: `cur-${Date.now()}`,
      classId: activeClassId || classes[0]?.id || 'cls-tsm',
      subject: newChap.subject || 'Physique',
      chapterNumber: newChap.chapterNumber || filtered.length + 1,
      title: newChap.title,
      objectives: newChap.objectives || 'Maîtrise des théorèmes',
      progress: newChap.progress || 100,
      status: (newChap.status as any) || 'Terminé',
      lastTaughtDate: newChap.lastTaughtDate || new Date().toISOString().split('T')[0],
      homeworkAssigned: newChap.homeworkAssigned || 'Exercices 1 à 5 du fascicule',
    };

    const updated = [...curriculum, created];
    Storage.saveCurriculum(updated);
    onCurriculumChange(updated);
    setIsCreating(false);
  };

  const handleDelete = (id: string) => {
    const updated = curriculum.filter((c) => c.id !== id);
    Storage.saveCurriculum(updated);
    onCurriculumChange(updated);
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="text-emerald-600" size={22} />
            Cahier de Texte et Progression du Programme
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Émargement des séances de cours, devoirs à la maison et état d'avancement des chapitres du MENA-ETFP.
          </p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-2"
        >
          <Plus size={16} /> Émarger un Cours
        </button>
      </div>

      <div className="space-y-4">
        {filtered.map((chap) => (
          <div
            key={chap.id}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  {chap.subject} — Chap. {chap.chapterNumber}
                </span>
                <span className="text-xs font-mono text-slate-400">{chap.lastTaughtDate}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{chap.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <strong className="text-slate-700 dark:text-slate-300">Objectifs :</strong> {chap.objectives}
              </p>
              {chap.homeworkAssigned && (
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                  <strong>Devoir donné :</strong> {chap.homeworkAssigned}
                </p>
              )}
            </div>

            <div className="flex items-center gap-4">
              <div className="w-32">
                <div className="flex justify-between text-[10px] font-bold mb-1 text-slate-600 dark:text-slate-400">
                  <span>Avancement</span>
                  <span>{chap.progress}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                    style={{ width: `${chap.progress}%` }}
                  ></div>
                </div>
              </div>

              <button
                onClick={() => handleDelete(chap.id)}
                className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                title="Supprimer"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Saisir une Séance dans le Cahier de Texte
            </h3>
            <form onSubmit={handleSaveChapter} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Matière</label>
                <select
                  value={newChap.subject || 'Physique'}
                  onChange={(e) => setNewChap({ ...newChap, subject: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                >
                  <option value="Physique">Physique</option>
                  <option value="Chimie">Chimie</option>
                  <option value="Mathématiques">Mathématiques</option>
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Titre du Chapitre / Leçon *</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Mouvement d'un projectile dans le champ de pesanteur"
                  value={newChap.title || ''}
                  onChange={(e) => setNewChap({ ...newChap, title: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Objectifs Pédagogiques Traités</label>
                <input
                  type="text"
                  placeholder="ex: Équations horaires, portée et flèche"
                  value={newChap.objectives || ''}
                  onChange={(e) => setNewChap({ ...newChap, objectives: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Devoir Donné / Travail à Faire</label>
                <input
                  type="text"
                  placeholder="ex: Exercices 8 et 12 page 45 du fascicule"
                  value={newChap.homeworkAssigned || ''}
                  onChange={(e) => setNewChap({ ...newChap, homeworkAssigned: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 text-white font-bold rounded-lg shadow"
                >
                  Enregistrer la Séance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
