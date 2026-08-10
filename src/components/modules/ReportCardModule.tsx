import React, { useState } from 'react';
import { Student, SchoolClass, GradeRecord, TeacherProfile, PeriodType } from '../../types';
import { computeStudentAverage, getMention } from '../../utils/storage';
import { FileText, Printer, Award, User, CheckCircle } from 'lucide-react';

interface ReportCardModuleProps {
  students: Student[];
  classes: SchoolClass[];
  grades: GradeRecord[];
  profile: TeacherProfile;
  activeClassId: string;
}

export const ReportCardModule: React.FC<ReportCardModuleProps> = ({
  students,
  classes,
  grades,
  profile,
  activeClassId,
}) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string>('blank_model');
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('Trimestre 1');

  const classStudents = activeClassId
    ? students.filter((s) => s.classId === activeClassId)
    : students;

  const isBlankMode = selectedStudentId === 'blank_model' || classStudents.length === 0;

  const activeStudent = isBlankMode
    ? undefined
    : students.find((s) => s.id === selectedStudentId) || classStudents[0];

  const studentClass = isBlankMode
    ? classes.find((c) => c.id === activeClassId)
    : classes.find((c) => c.id === activeStudent?.classId);

  // Compute student grades breakdown by subject
  const studentGrades = activeStudent
    ? grades.filter((g) => g.studentId === activeStudent.id && g.period === selectedPeriod)
    : [];

  // Blank template rows (10 empty rows for virgin A4 form)
  const blankRows = Array.from({ length: 10 }, (_, i) => ({
    id: i,
    subject: '........................................................................',
    hasGrades: false,
    average: '......',
    coefficient: '......',
    weightedAvg: '......',
    appreciation: '........................................................................',
  }));

  // Student subject rows
  const actualSubjects = Array.from(new Set(studentGrades.map((g) => g.subject)));

  const studentSubjectRows = actualSubjects.map((subj) => {
    const subjGrades = studentGrades.filter((g) => g.subject === subj);
    const hasGrades = subjGrades.length > 0;
    const totalScore = subjGrades.reduce((sum, g) => sum + g.score * g.coefficient, 0);
    const totalCoef = subjGrades.reduce((sum, g) => sum + g.coefficient, 0);
    const avg = totalCoef > 0 ? Number((totalScore / totalCoef).toFixed(2)) : 0;

    return {
      id: subj,
      subject: subj,
      hasGrades,
      average: avg.toString(),
      coefficient: totalCoef > 0 ? totalCoef.toString() : '2',
      weightedAvg: Number((avg * (totalCoef > 0 ? totalCoef : 2)).toFixed(2)).toString(),
      appreciation: !hasGrades
        ? '-'
        : avg >= 16
        ? 'Excellent niveau, travail très rigoureux'
        : avg >= 14
        ? 'Très bon travail, compétences acquises'
        : avg >= 12
        ? 'Ensemble satisfaisant, poursuivez ainsi'
        : avg >= 10
        ? 'Passable, doit intensifier ses efforts'
        : 'Insuffisant, travail régulier exigé',
    };
  });

  const subjectRows = isBlankMode || studentSubjectRows.length === 0 ? blankRows : studentSubjectRows;

  const grandTotalWeighted = !isBlankMode
    ? studentSubjectRows.reduce((acc, row) => acc + (row.hasGrades ? Number(row.weightedAvg) : 0), 0)
    : 0;

  const grandTotalCoef = !isBlankMode
    ? studentSubjectRows.reduce((acc, row) => acc + (row.hasGrades ? Number(row.coefficient) : 0), 0)
    : 0;

  const hasAnyGrades = !isBlankMode && studentSubjectRows.some((r) => r.hasGrades);

  const generalAverage = hasAnyGrades && grandTotalCoef > 0
    ? Number((grandTotalWeighted / grandTotalCoef).toFixed(2))
    : 0;

  const mentionInfo = hasAnyGrades ? getMention(generalAverage) : { text: '................', color: 'text-slate-400' };

  // Calculate Rank
  let rankText = '................';
  if (activeStudent) {
    const allClassStudents = students.filter((s) => s.classId === activeStudent.classId);
    const classAverages = allClassStudents.map((std) => ({
      id: std.id,
      avg: computeStudentAverage(std.id, grades, selectedPeriod).average,
    }));
    classAverages.sort((a, b) => b.avg - a.avg);

    const studentRankIdx = classAverages.findIndex((a) => a.id === activeStudent.id);
    rankText = studentRankIdx >= 0 ? (studentRankIdx === 0 ? '1er' : `${studentRankIdx + 1}ème`) : '................';
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Controls Header (Hidden during print) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="text-emerald-600" size={22} />
            Édition et Impression des Bulletins Scolaires Officiels
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Mise en page conforme aux directives du MENA-ETFP Guinée pour impression A4 haute définition.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
          >
            <option value="blank_model">📄 Modèle Bulletin Vierge (Spécimen)</option>
            {classStudents.map((s) => (
              <option key={s.id} value={s.id}>
                Élève: {s.lastName} {s.firstName} ({s.matricule})
              </option>
            ))}
          </select>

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
            onClick={handlePrint}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-2"
          >
            <Printer size={16} /> Imprimer en A4
          </button>
        </div>
      </div>

      {/* Official A4 Printable Report Card Container */}
      <div className="print-report-container max-w-4xl mx-auto bg-white text-slate-900 p-8 rounded-2xl border border-slate-300 shadow-xl space-y-6">
        {/* Header MENA-ETFP Republic of Guinea */}
        <div className="border-b-2 border-emerald-800 pb-4 flex items-center justify-between">
          <div className="text-center w-full">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-700">
              RÉPUBLIQUE DE GUINÉE
            </h3>
            <p className="text-[10px] italic font-semibold text-slate-600">
              Travail - Justice - Solidarité
            </p>
            <div className="my-1 border-t border-slate-300 w-24 mx-auto"></div>
            <h1 className="text-sm font-black uppercase tracking-wide text-emerald-800">
              MINISTÈRE DE L'ÉDUCATION NATIONALE, DE L'ALPHABÉTISATION, DE L'ENSEIGNEMENT TECHNIQUE ET DE LA FORMATION PROFESSIONNELLE (MENA-ETFP)
            </h1>
            <p className="text-xs font-bold text-slate-800 mt-1">
              Établissement : {profile.institution || '..........................................................'} — {profile.city || 'Conakry'}
            </p>
          </div>
        </div>

        {/* Title */}
        <div className="text-center bg-slate-100 py-2 rounded-xl border border-slate-300">
          <h2 className="text-base font-black uppercase text-emerald-900 tracking-wider">
            BULLETIN DE NOTES — {selectedPeriod.toUpperCase()}
          </h2>
          <p className="text-xs font-semibold text-slate-600">
            Année Scolaire : <span className="font-bold text-slate-900">{profile.academicYear}</span>
          </p>
        </div>

        {/* Student & Class Details Grid */}
        <div className="grid grid-cols-2 gap-4 text-xs p-4 bg-slate-50 rounded-xl border border-slate-200">
          <div>
            <span className="font-semibold text-slate-500">Nom & Prénom(s) :</span>{' '}
            <strong className="text-sm text-slate-900 uppercase">
              {activeStudent ? `${activeStudent.lastName} ${activeStudent.firstName}` : '..........................................................'}
            </strong>
          </div>
          <div>
            <span className="font-semibold text-slate-500">N° Matricule :</span>{' '}
            <strong className="font-mono text-emerald-800">
              {activeStudent?.matricule || '....................'}
            </strong>
          </div>
          <div>
            <span className="font-semibold text-slate-500">Classe / Option :</span>{' '}
            <strong className="text-slate-900">
              {studentClass ? `${studentClass.name} (${studentClass.series})` : '....................'}
            </strong>
          </div>
          <div>
            <span className="font-semibold text-slate-500">Date de Naissance :</span>{' '}
            <strong>
              {activeStudent ? `${activeStudent.birthDate} à ${activeStudent.birthPlace}` : '....................'}
            </strong>
          </div>
          <div>
            <span className="font-semibold text-slate-500">Statut élève :</span>{' '}
            <strong>{activeStudent?.status || 'Titulaire'}</strong>
          </div>
          <div>
            <span className="font-semibold text-slate-500">Direction / Censeur :</span>{' '}
            <strong>{profile.fullName || 'Direction / Censeur'}</strong>
          </div>
        </div>

        {/* Table Grades */}
        <div className="border border-slate-300 rounded-lg overflow-hidden">
          <table className="w-full text-left text-xs divide-y divide-slate-300">
            <thead className="bg-emerald-800 text-white font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-3 py-2">Matières Enseignées</th>
                <th className="px-3 py-2 text-center">Moy. / 20</th>
                <th className="px-3 py-2 text-center">Coef.</th>
                <th className="px-3 py-2 text-center">Moy. Pondérée</th>
                <th className="px-3 py-2">Appréciation du Professeur</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {subjectRows.map((row) => (
                <tr key={row.id}>
                  <td className="px-3 py-2.5 font-bold text-slate-900">{row.subject}</td>
                  <td className="px-3 py-2.5 text-center font-bold text-emerald-800">
                    {row.average}
                  </td>
                  <td className="px-3 py-2.5 text-center font-semibold">{row.coefficient}</td>
                  <td className="px-3 py-2.5 text-center font-bold">
                    {row.weightedAvg}
                  </td>
                  <td className="px-3 py-2.5 italic text-slate-700">{row.appreciation}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-100 font-bold border-t-2 border-slate-300 text-slate-900">
              <tr>
                <td className="px-3 py-2.5 uppercase">TOTAL GÉNÉRAL</td>
                <td className="px-3 py-2.5 text-center text-emerald-800 font-extrabold">
                  {hasAnyGrades ? `${generalAverage} / 20` : '- / 20'}
                </td>
                <td className="px-3 py-2.5 text-center">{hasAnyGrades ? grandTotalCoef : '-'}</td>
                <td className="px-3 py-2.5 text-center">{hasAnyGrades ? grandTotalWeighted : '-'}</td>
                <td className="px-3 py-2.5 font-bold text-emerald-800">
                  MENTION : {hasAnyGrades ? mentionInfo.text.toUpperCase() : '-'}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Summary Footer */}
        <div className="grid grid-cols-3 gap-4 text-xs text-center">
          <div className="p-3 bg-slate-50 border border-slate-300 rounded-xl">
            <span className="block text-[10px] text-slate-500 uppercase font-bold">Moyenne Générale</span>
            <span className="text-base font-black text-emerald-800">
              {hasAnyGrades ? `${generalAverage} / 20` : '- / 20'}
            </span>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-300 rounded-xl">
            <span className="block text-[10px] text-slate-500 uppercase font-bold">Rang dans la classe</span>
            <span className="text-base font-black text-slate-900">
              {activeStudent ? `${rankText} sur ${students.filter(s => s.classId === activeStudent.classId).length}` : '- / -'}
            </span>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-300 rounded-xl">
            <span className="block text-[10px] text-slate-500 uppercase font-bold">Décision du Conseil</span>
            <span className="text-xs font-bold text-emerald-800">
              {hasAnyGrades ? mentionInfo.text : 'En attente des évaluations'}
            </span>
          </div>
        </div>

        {/* Signatures */}
        <div className="pt-8 grid grid-cols-2 gap-8 text-xs text-slate-800">
          <div className="text-center">
            <p className="font-bold underline">Le Professeur Principal / Censeur</p>
            <p className="mt-1 font-semibold">{profile.fullName || 'Le Censeur'}</p>
            <div className="h-16"></div>
          </div>

          <div className="text-center">
            <p className="font-bold underline">Le Chef d'Établissement (Signature)</p>
            <p className="mt-1 font-semibold">Le Proviseur / Directeur Général</p>
            <div className="h-16"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
