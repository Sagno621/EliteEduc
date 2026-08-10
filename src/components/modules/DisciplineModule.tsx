import React, { useState } from 'react';
import { DisciplineRecord, Student, SchoolClass, DisciplineType } from '../../types';
import { Storage } from '../../utils/storage';
import { Shield, Plus, Trash2, Award, AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface DisciplineModuleProps {
  discipline: DisciplineRecord[];
  students: Student[];
  classes: SchoolClass[];
  activeClassId: string;
  onDisciplineChange: (updated: DisciplineRecord[]) => void;
}

export const DisciplineModule: React.FC<DisciplineModuleProps> = ({
  discipline,
  students,
  classes,
  activeClassId,
  onDisciplineChange,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newRec, setNewRec] = useState<Partial<DisciplineRecord>>({
    type: 'Avertissement',
    date: new Date().toISOString().split('T')[0],
  });

  const classStudents = activeClassId
    ? students.filter((s) => s.classId === activeClassId)
    : students;

  const filteredDiscipline = activeClassId
    ? discipline.filter((d) => d.classId === activeClassId)
    : discipline;

  const handleSaveDiscipline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRec.studentId || !newRec.motif) return;

    const created: DisciplineRecord = {
      id: `disc-${Date.now()}`,
      classId: activeClassId || students.find((s) => s.id === newRec.studentId)?.classId || 'cls-tsm',
      studentId: newRec.studentId,
      date: newRec.date || new Date().toISOString().split('T')[0],
      type: (newRec.type as DisciplineType) || 'Avertissement',
      motif: newRec.motif,
      sanctionOrReward: newRec.sanctionOrReward || 'Inscription au registre',
    };

    const updated = [...discipline, created];
    Storage.saveDiscipline(updated);
    onDisciplineChange(updated);
    setIsCreating(false);
  };

  const handleDelete = (id: string) => {
    const updated = discipline.filter((d) => d.id !== id);
    Storage.saveDiscipline(updated);
    onDisciplineChange(updated);
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="text-emerald-600" size={22} />
            Vie Scolaire et Registre Disciplinaire
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Gestion des avertissements, blâmes, conseils de discipline, félicitations et encouragements.
          </p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-2"
        >
          <Plus size={16} /> Enregistrer un Événement
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDiscipline.map((item) => {
          const std = students.find((s) => s.id === item.studentId);
          const isReward = item.type === 'Félicitation' || item.type === 'Encouragement';

          return (
            <div
              key={item.id}
              className={`p-5 rounded-2xl border transition shadow-xs ${
                isReward
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
                  : 'bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-900/40'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      isReward
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
                        : 'bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-300'
                    }`}
                  >
                    {item.type}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">{item.date}</span>
                </div>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1 text-slate-400 hover:text-red-600 transition"
                  title="Supprimer"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="mt-3 font-bold text-slate-900 dark:text-white text-sm">
                {std ? `${std.lastName} ${std.firstName}` : 'Élève non spécifié'}
              </div>

              <div className="mt-2 text-xs text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-500">Motif :</span> {item.motif}
              </div>

              <div className="mt-1 text-xs text-slate-500 italic">
                <span className="font-semibold text-slate-500">Décision :</span> {item.sanctionOrReward}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Saisir un Événement Disciplinaire ou Mérite
            </h3>
            <form onSubmit={handleSaveDiscipline} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Élève concerné *</label>
                <select
                  required
                  value={newRec.studentId || ''}
                  onChange={(e) => setNewRec({ ...newRec, studentId: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="">-- Sélectionner l'élève --</option>
                  {classStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.lastName} {s.firstName} ({s.matricule})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Type d'acte / Décision</label>
                <select
                  value={newRec.type || 'Avertissement'}
                  onChange={(e) => setNewRec({ ...newRec, type: e.target.value as any })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="Félicitation">Félicitation (Encouragement Honorifique)</option>
                  <option value="Encouragement">Encouragement</option>
                  <option value="Avertissement">Avertissement</option>
                  <option value="Blâme">Blâme Disciplinaire</option>
                  <option value="Exclusion temporaire">Exclusion Temporaire</option>
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Motif de la décision *</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Excellent travail en Physique, Retard répété"
                  value={newRec.motif || ''}
                  onChange={(e) => setNewRec({ ...newRec, motif: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Sanction ou Récompense appliquée</label>
                <input
                  type="text"
                  placeholder="ex: Convocation tuteur, Attestation d'Honneur"
                  value={newRec.sanctionOrReward || ''}
                  onChange={(e) => setNewRec({ ...newRec, sanctionOrReward: e.target.value })}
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
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
