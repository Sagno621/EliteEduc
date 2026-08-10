import React, { useState } from 'react';
import { NationalExamRecord, Student, SchoolClass } from '../../types';
import { Storage } from '../../utils/storage';
import { GraduationCap, Search, Edit, CheckCircle2, AlertTriangle, Printer } from 'lucide-react';

interface NationalExamsModuleProps {
  exams: NationalExamRecord[];
  students: Student[];
  classes: SchoolClass[];
  activeClassId: string;
  onExamsChange: (updated: NationalExamRecord[]) => void;
}

export const NationalExamsModule: React.FC<NationalExamsModuleProps> = ({
  exams,
  students,
  classes,
  activeClassId,
  onExamsChange,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingExam, setEditingExam] = useState<Partial<NationalExamRecord> | null>(null);

  const classStudents = activeClassId
    ? students.filter((s) => s.classId === activeClassId)
    : students;

  const filteredStudents = classStudents.filter((s) =>
    `${s.lastName} ${s.firstName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.matricule.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSaveExamRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExam?.studentId) return;

    const existing = exams.find((x) => x.studentId === editingExam.studentId);
    let updated: NationalExamRecord[];

    const rec: NationalExamRecord = {
      id: existing?.id || `exm-${Date.now()}`,
      studentId: editingExam.studentId,
      examType: editingExam.examType || 'BACCALAUREAT UNIQUE',
      tableNumber: editingExam.tableNumber || `TB-${Math.floor(10000 + Math.random() * 90000)}`,
      centerName: editingExam.centerName || 'Lycée 2 Octobre (Conakry)',
      pvNumber: editingExam.pvNumber || `PV-${Math.floor(1000 + Math.random() * 9000)}`,
      anonymityCode: editingExam.anonymityCode || `ANO-${Math.floor(100 + Math.random() * 900)}`,
      status: editingExam.status || 'Inscrit Validé',
    };

    if (existing) {
      updated = exams.map((x) => (x.id === existing.id ? rec : x));
    } else {
      updated = [...exams, rec];
    }

    Storage.saveNationalExams(updated);
    onExamsChange(updated);
    setEditingExam(null);
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="text-emerald-600" size={22} />
            Gestion des Examens Nationaux (CEE, BEPC, Baccalauréat Unique)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Relevé des N° de Table officiels, numéros PV, centres d'examen et anonymats transmis par le MENA-ETFP.
          </p>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher élève ou matricule..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Élève</th>
                <th className="px-4 py-3">Examen Visé</th>
                <th className="px-4 py-3">N° de Table Officiel</th>
                <th className="px-4 py-3">N° PV</th>
                <th className="px-4 py-3">Centre d'Examen Affecté</th>
                <th className="px-4 py-3">Statut Dossier</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredStudents.map((std) => {
                const rec = exams.find((x) => x.studentId === std.id);

                return (
                  <tr key={std.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {std.lastName} {std.firstName}
                      <div className="text-[10px] text-emerald-600 font-mono font-normal">{std.matricule}</div>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-700 dark:text-slate-300">
                      {rec?.examType || 'BACCALAUREAT UNIQUE'}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      {rec?.tableNumber || 'Non attribué'}
                    </td>
                    <td className="px-4 py-3 font-mono">{rec?.pvNumber || 'En cours'}</td>
                    <td className="px-4 py-3 font-medium">{rec?.centerName || 'Centre Conakry'}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <CheckCircle2 size={12} /> {rec?.status || 'Validé'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() =>
                          setEditingExam(
                            rec || {
                              studentId: std.id,
                              examType: 'BACCALAUREAT UNIQUE',
                              tableNumber: `TB-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                              pvNumber: `PV-${Math.floor(1000 + Math.random() * 9000)}`,
                              centerName: 'Lycée 2 Octobre (Conakry)',
                              status: 'Inscrit Validé',
                            }
                          )
                        }
                        className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium rounded-lg text-[11px] ml-auto flex items-center gap-1"
                      >
                        <Edit size={13} /> Éditer Fiche
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Édition Identifiants Examen National
            </h3>
            <form onSubmit={handleSaveExamRecord} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Type d'Examen</label>
                <select
                  value={editingExam.examType || 'BACCALAUREAT UNIQUE'}
                  onChange={(e) => setEditingExam({ ...editingExam, examType: e.target.value as any })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                >
                  <option value="CEE">CEE (6ème Année)</option>
                  <option value="BEPC">BEPC (10ème Année)</option>
                  <option value="BACCALAUREAT UNIQUE">BACCALAURÉAT UNIQUE (Terminale)</option>
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">N° de Table Officiel *</label>
                <input
                  type="text"
                  required
                  placeholder="ex: TB-2026-9812"
                  value={editingExam.tableNumber || ''}
                  onChange={(e) => setEditingExam({ ...editingExam, tableNumber: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">N° PV (Procès-Verbal)</label>
                <input
                  type="text"
                  placeholder="ex: PV-4589"
                  value={editingExam.pvNumber || ''}
                  onChange={(e) => setEditingExam({ ...editingExam, pvNumber: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Centre d'Examen Assigné</label>
                <input
                  type="text"
                  placeholder="ex: Lycée 2 Octobre (Conakry)"
                  value={editingExam.centerName || ''}
                  onChange={(e) => setEditingExam({ ...editingExam, centerName: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingExam(null)}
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
