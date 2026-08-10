import React from 'react';
import { Student, SchoolClass, GradeRecord, AttendanceRecord } from '../../types';
import { computeStudentAverage } from '../../utils/storage';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { BarChart3, Users, Award, CalendarCheck, TrendingUp, ShieldCheck } from 'lucide-react';

interface StatisticsModuleProps {
  students: Student[];
  classes: SchoolClass[];
  grades: GradeRecord[];
  attendance: AttendanceRecord[];
  activeClassId: string;
}

export const StatisticsModule: React.FC<StatisticsModuleProps> = ({
  students,
  classes,
  grades,
  attendance,
  activeClassId,
}) => {
  const filteredStudents = activeClassId
    ? students.filter((s) => s.classId === activeClassId)
    : students;

  const filteredGrades = activeClassId
    ? grades.filter((g) => g.classId === activeClassId)
    : grades;

  const totalStudents = filteredStudents.length;
  const femaleCount = filteredStudents.filter((s) => s.gender === 'F').length;
  const maleCount = totalStudents - femaleCount;

  // Pass rate and averages
  const studentAverages = filteredStudents.map((std) => {
    const res = computeStudentAverage(std.id, filteredGrades);
    return res.average;
  });

  const validAverages = studentAverages.filter((avg) => avg > 0);
  const classGeneralAverage =
    validAverages.length > 0
      ? Number((validAverages.reduce((a, b) => a + b, 0) / validAverages.length).toFixed(2))
      : 0;

  const passingStudents = validAverages.filter((avg) => avg >= 10).length;
  const passRatePercentage =
    validAverages.length > 0
      ? Math.round((passingStudents / validAverages.length) * 100)
      : 0;

  // Attendance rate
  const classAttendance = activeClassId
    ? attendance.filter((a) => a.classId === activeClassId)
    : attendance;

  const totalPresenceLogs = classAttendance.length;
  const presentsCount = classAttendance.filter((a) => a.status === 'Present').length;
  const attendancePercentage =
    totalPresenceLogs > 0 ? Math.round((presentsCount / totalPresenceLogs) * 100) : 100;

  // Mention breakdown chart data
  const mentionsData = [
          { name: 'Très Bien (≥16)', count: validAverages.filter((a) => a >= 16).length, color: '#8b5cf6' },
          { name: 'Bien (14-16)', count: validAverages.filter((a) => a >= 14 && a < 16).length, color: '#10b981' },
          { name: 'Assez Bien (12-14)', count: validAverages.filter((a) => a >= 12 && a < 14).length, color: '#3b82f6' },
          { name: 'Passable (10-12)', count: validAverages.filter((a) => a >= 10 && a < 12).length, color: '#f59e0b' },
          { name: 'Insuffisant (<10)', count: validAverages.filter((a) => a < 10).length, color: '#ef4444' },
  ];

  // Gender chart data
  const genderData = [
    { name: 'Garçons (M)', value: maleCount, color: '#3b82f6' },
    { name: 'Filles (F)', value: femaleCount, color: '#ec4899' },
  ];

  // Class Comparison Data
  const classComparisonData = classes.map((cls) => {
    const clsStudents = students.filter((s) => s.classId === cls.id);
    const clsGrades = grades.filter((g) => g.classId === cls.id);
    const avgs = clsStudents
      .map((s) => computeStudentAverage(s.id, clsGrades).average)
      .filter((a) => a > 0);
    const avgScore = avgs.length > 0 ? Number((avgs.reduce((a, b) => a + b, 0) / avgs.length).toFixed(1)) : 0;

    return {
      name: cls.name,
      Moyenne: avgScore,
      Effectif: clsStudents.length,
    };
  });

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="text-emerald-600" size={22} />
            Indicateurs Pédagogiques et Statistiques (KPI)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Analyse analytique globale et comparative selon les normes de l'enseignement secondaire guinéen.
          </p>
        </div>
      </div>

      {/* KPI Cards Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Effectif Total Élèves</span>
            <Users size={18} className="text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{totalStudents}</div>
          <div className="text-[10px] text-slate-500">
            {maleCount} Garçons ({Math.round((maleCount / (totalStudents || 1)) * 100)}%) • {femaleCount} Filles ({Math.round((femaleCount / (totalStudents || 1)) * 100)}%)
          </div>
        </div>

        {/* Moyenne Générale */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Moyenne de Classe</span>
            <Award size={18} className="text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400">{classGeneralAverage} / 20</div>
          <div className="text-[10px] text-slate-500">Calculée sur toutes les évaluations du trimestre</div>
        </div>

        {/* Taux de Réussite */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Taux d'Admissibilité (≥10)</span>
            <TrendingUp size={18} className="text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{passRatePercentage}%</div>
          <div className="text-[10px] text-slate-500">{passingStudents} élève(s) ont la moyenne réglementaire</div>
        </div>

        {/* Assiduité */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Taux de Présence</span>
            <CalendarCheck size={18} className="text-purple-600" />
          </div>
          <div className="text-2xl font-black text-purple-600 dark:text-purple-400">{attendancePercentage}%</div>
          <div className="text-[10px] text-slate-500">Registre d'appel officiel des cours</div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mentions Distribution BarChart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Répartition des Mentions (Échelle Officielle MENA-ETFP)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mentionsData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]}>
                  {mentionsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Class Comparison BarChart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Moyenne Comparative entre les Classes
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classComparisonData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 20]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="Moyenne" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
