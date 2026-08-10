import React, { useState } from 'react';
import { CompetencyRecord, Student, SchoolClass, CompetencyLevel } from '../../types';
import { Storage } from '../../utils/storage';
import { CheckSquare, Plus, Trash2, CheckCircle2, Clock, XCircle } from 'lucide-react';

interface CompetencyModuleProps {
  competencies: CompetencyRecord[];
  students: Student[];
  classes: SchoolClass[];
  activeClassId: string;
  onCompetenciesChange: (updated: CompetencyRecord[]) => void;
}

export const CompetencyModule: React.FC<CompetencyModuleProps> = ({
  competencies,
  students,
  classes,
  activeClassId,
  onCompetenciesChange,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newComp, setNewComp] = useState<Partial<CompetencyRecord>>({
    subject: 'Physique',
    domain: 'Mécanique',
    status: 'Acquis',
  });

  const classStudents = activeClassId
    ? students.filter((s) => s.classId === activeClassId)
    : students;

  const filteredCompetencies = activeClassId
    ? competencies.filter((c) => c.classId === activeClassId)
    : competencies;

  const handleSaveCompetency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComp.studentId || !newComp.competenceName) return;

    const created: CompetencyRecord = {
      id: `cmp-${Date.now()}`,
      classId: activeClassId || students.find((s) => s.id === newComp.studentId)?.classId || 'cls-tsm',
      studentId: newComp.studentId,
      subject: newComp.subject || 'Physique',
      domain: newComp.domain || 'Général',
      competenceName: newComp.competenceName,
      status: (newComp.status as CompetencyLevel) || 'Acquis',
      comment: newComp.comment || '',
    };

    const updated = [...competencies, created];
    Storage.saveCompetencies(updated);
    onCompetenciesChange(updated);
    setIsCreating(false);
  };

  const handleDelete = (id: string) => {
    const updated = competencies.filter((c) => c.id !== id);
    Storage.saveCompetencies(updated);
    onCompetenciesChange(updated);
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CheckSquare className="text-emerald-600" size={22} />
            Évaluation par Compétences et Objectifs Pédagogiques
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Grille de suivi par domaine d'apprentissage (Acquis, En cours d'acquisition, Non acquis) selon le programme MENA-ETFP.
          </p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-2"
        >
          <Plus size={16} /> Évaluer une Compétence
        </button>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Élève</th>
                <th className="px-4 py-3">Matière & Domaine</th>
                <th className="px-4 py-3">Intitulé de la Compétence Visée</th>
                <th className="px-4 py-3">Niveau d'Acquisition</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredCompetencies.map((item) => {
                const std = students.find((s) => s.id === item.studentId);

                return (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {std ? `${std.lastName} ${std.firstName}` : 'Inconnu'}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      <span className="font-bold text-emerald-600">{item.subject}</span> • {item.domain}
                    </td>
                    <td className="px-4 py-3">{item.competenceName}</td>
                    <td className="px-4 py-3">
                      {item.status === 'Acquis' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          <CheckCircle2 size={12} /> Acquis
                        </span>
                      )}
                      {item.status === "En cours" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          <Clock size={12} /> En cours
                        </span>
                      )}
                      {item.status === 'Non acquis' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300">
                          <XCircle size={12} /> Non acquis
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Évaluer une Nouvelle Compétence
            </h3>
            <form onSubmit={handleSaveCompetency} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Élève *</label>
                <select
                  required
                  value={newComp.studentId || ''}
                  onChange={(e) => setNewComp({ ...newComp, studentId: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="">-- Sélectionner un élève --</option>
                  {classStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.lastName} {s.firstName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Matière</label>
                <select
                  value={newComp.subject || 'Physique'}
                  onChange={(e) => setNewComp({ ...newComp, subject: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="Physique">Physique</option>
                  <option value="Chimie">Chimie</option>
                  <option value="Mathématiques">Mathématiques</option>
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Domaine d'apprentissage</label>
                <input
                  type="text"
                  placeholder="ex: Mécanique, Chimie Organique, Analyse"
                  value={newComp.domain || ''}
                  onChange={(e) => setNewComp({ ...newComp, domain: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Intitulé de la compétence *</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Déterminer la vitesse limite par intégration"
                  value={newComp.competenceName || ''}
                  onChange={(e) => setNewComp({ ...newComp, competenceName: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Niveau d'Acquisition</label>
                <select
                  value={newComp.status || 'Acquis'}
                  onChange={(e) => setNewComp({ ...newComp, status: e.target.value as any })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="Acquis">Acquis</option>
                  <option value="En cours">En cours d'acquisition</option>
                  <option value="Non acquis">Non acquis</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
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
