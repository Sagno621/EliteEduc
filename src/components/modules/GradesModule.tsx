import React, { useState } from 'react';
import { GradeRecord, Student, SchoolClass, PeriodType } from '../../types';
import { Storage, getMention, computeStudentAverage } from '../../utils/storage';
import { Award, Plus, Trash2, Edit, Calculator, Check, AlertCircle } from 'lucide-react';

interface GradesModuleProps {
  grades: GradeRecord[];
  students: Student[];
  classes: SchoolClass[];
  activeClassId: string;
  onGradesChange: (updated: GradeRecord[]) => void;
}

export const GradesModule: React.FC<GradesModuleProps> = ({
  grades,
  students,
  classes,
  activeClassId,
  onGradesChange,
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('Trimestre 1');
  const [selectedSubject, setSelectedSubject] = useState<string>('Toutes');
  const [isAddingEval, setIsAddingEval] = useState(false);

  const [evalNameInput, setEvalNameInput] = useState('Contrôle 2');
  const [coefInput, setCoefInput] = useState(3);
  const [evalSubjectInput, setEvalSubjectInput] = useState('Physique');

  const classStudents = activeClassId
    ? students.filter((s) => s.classId === activeClassId)
    : students;

  const classGrades = activeClassId
    ? grades.filter((g) => g.classId === activeClassId)
    : grades;

  // Calculate averages and rankings for students in this view
  const studentStats = classStudents.map((std) => {
    const { average, totalCoef, count } = computeStudentAverage(std.id, classGrades, selectedPeriod);
    const mention = getMention(average);

    return {
      student: std,
      average,
      totalCoef,
      count,
      mention,
    };
  });

  // Sort descending by average to compute rank
  const sortedStats = [...studentStats].sort((a, b) => b.average - a.average);
  const ranksMap: { [studentId: string]: number } = {};
  sortedStats.forEach((st, idx) => {
    ranksMap[st.student.id] = idx + 1;
  });

  const handleScoreChange = (
    studentId: string,
    subject: string,
    evaluationName: string,
    scoreVal: number,
    coef: number
  ) => {
    const existing = classGrades.find(
      (g) =>
        g.studentId === studentId &&
        g.period === selectedPeriod &&
        g.subject === subject &&
        g.evaluationName === evaluationName
    );

    let updated: GradeRecord[];
    const validScore = Math.max(0, Math.min(20, scoreVal));

    if (existing) {
      updated = grades.map((g) => (g.id === existing.id ? { ...g, score: validScore } : g));
    } else {
      const newGrade: GradeRecord = {
        id: `grd-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        classId: activeClassId || students.find((s) => s.id === studentId)?.classId || 'cls-tsm',
        studentId,
        subject,
        period: selectedPeriod,
        evaluationName,
        score: validScore,
        coefficient: coef,
        date: new Date().toISOString().split('T')[0],
      };
      updated = [...grades, newGrade];
    }

    Storage.saveGrades(updated);
    onGradesChange(updated);
  };

  const handleCreateEvaluationColumn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evalNameInput) return;

    let updated = [...grades];
    classStudents.forEach((std) => {
      const exists = updated.some(
        (g) =>
          g.studentId === std.id &&
          g.period === selectedPeriod &&
          g.subject === evalSubjectInput &&
          g.evaluationName === evalNameInput
      );

      if (!exists) {
        updated.push({
          id: `grd-${Date.now()}-${std.id}`,
          classId: std.classId,
          studentId: std.id,
          subject: evalSubjectInput,
          period: selectedPeriod,
          evaluationName: evalNameInput,
          score: 10,
          coefficient: coefInput,
          date: new Date().toISOString().split('T')[0],
        });
      }
    });

    Storage.saveGrades(updated);
    onGradesChange(updated);
    setIsAddingEval(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="text-emerald-600" size={22} />
            Carnet de Notes, Averages & Mention Strictes
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Calcul automatique des moyennes trimestrielles, rang de la classe et attributions des mentions (Insuffisant, Passable, Assez Bien, Bien, Très Bien).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as PeriodType)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
          >
            <option value="Trimestre 1">Trimestre 1</option>
            <option value="Trimestre 2">Trimestre 2</option>
            <option value="Trimestre 3">Trimestre 3</option>
          </select>

          <button
            onClick={() => setIsAddingEval(true)}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Plus size={16} /> Nouvelle Évaluation
          </button>
        </div>
      </div>

      {/* Grade Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Rang</th>
                <th className="px-4 py-3">Matricule</th>
                <th className="px-4 py-3">Élève</th>
                <th className="px-4 py-3">Moyenne Générale (/20)</th>
                <th className="px-4 py-3">Mention Officielle</th>
                <th className="px-4 py-3 text-right">Matières & Notes Saisies</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {studentStats.map((st) => {
                const rank = ranksMap[st.student.id];
                const studentGrades = classGrades.filter(
                  (g) => g.studentId === st.student.id && g.period === selectedPeriod
                );

                return (
                  <tr key={st.student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-black text-center text-slate-700 dark:text-slate-300">
                      <span className="inline-block px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
                        {rank === 1 ? '1er' : `${rank}ème`}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-emerald-600">{st.student.matricule}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {st.student.lastName} {st.student.firstName}
                    </td>
                    <td className="px-4 py-3 font-black text-sm text-blue-600 dark:text-blue-400">
                      {st.average > 0 ? `${st.average} / 20` : 'N/A'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${st.mention.badgeBg}`}>
                        {st.mention.text}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {studentGrades.map((g) => (
                          <div
                            key={g.id}
                            className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700"
                          >
                            <span className="font-semibold text-[10px] text-slate-500">{g.subject} ({g.evaluationName}):</span>
                            <input
                              type="number"
                              min={0}
                              max={20}
                              step={0.5}
                              value={g.score}
                              onChange={(e) =>
                                handleScoreChange(
                                  st.student.id,
                                  g.subject,
                                  g.evaluationName,
                                  Number(e.target.value),
                                  g.coefficient
                                )
                              }
                              className="w-12 px-1 py-0.5 font-bold text-center bg-white dark:bg-slate-900 rounded border border-slate-300 dark:border-slate-600 text-xs text-emerald-700 dark:text-emerald-400"
                            />
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Evaluation Modal */}
      {isAddingEval && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Créer une Nouvelle Colonne d'Évaluation
            </h3>
            <form onSubmit={handleCreateEvaluationColumn} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Matière concernée</label>
                <select
                  value={evalSubjectInput}
                  onChange={(e) => setEvalSubjectInput(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="Physique">Physique</option>
                  <option value="Chimie">Chimie</option>
                  <option value="Mathématiques">Mathématiques</option>
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Titre de l'épreuve *</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Contrôle 2, Devoir de Synthèse, Composition"
                  value={evalNameInput}
                  onChange={(e) => setEvalNameInput(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Coefficient de l'évaluation</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={coefInput}
                  onChange={(e) => setCoefInput(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingEval(false)}
                  className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 text-white font-bold rounded-lg shadow"
                >
                  Ajouter à la Classe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
