import {
  TeacherProfile,
  SchoolClass,
  Student,
  AttendanceRecord,
  GradeRecord,
  CompetencyRecord,
  LogbookEntry,
  TimetableEntry,
  SupplyItem,
  DisciplineRecord,
  NationalExamRecord,
  FinancialTransaction,
  CurriculumChapter,
  SinglePhraseQuestion,
} from '../types';

import {
  initialTeacherProfile,
  initialClasses,
  initialStudents,
  initialAttendance,
  initialGrades,
  initialCompetencies,
  initialLogbook,
  initialTimetable,
  initialSupplies,
  initialDiscipline,
  initialExamRecords,
  initialFinancialTransactions,
  initialCurriculumChapters,
  initialSinglePhraseQuestions,
} from '../data/initialData';

const KEYS = {
  PROFILE: 'elite_teacher_profile',
  CLASSES: 'elite_classes',
  STUDENTS: 'elite_students',
  ATTENDANCE: 'elite_attendance',
  GRADES: 'elite_grades',
  COMPETENCIES: 'elite_competencies',
  LOGBOOK: 'elite_logbook',
  TIMETABLE: 'elite_timetable',
  SUPPLIES: 'elite_supplies',
  DISCIPLINE: 'elite_discipline',
  EXAMS: 'elite_exams',
  FINANCE: 'elite_finance',
  CURRICULUM: 'elite_curriculum',
  QUESTIONS: 'elite_questions',
  THEME: 'elite_theme',
  AUTH: 'elite_auth_session',
};

function getItem<T>(key: string, defaultValue: T): T {
  try {
    const data = localStorage.getItem(key);
    if (!data) return defaultValue;
    return JSON.parse(data);
  } catch (err) {
    console.error(`Erreur de lecture localStorage pour ${key}:`, err);
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Erreur d'écriture localStorage pour ${key}:`, err);
  }
}

// Storage API
export const Storage = {
  getProfile: (): TeacherProfile => getItem(KEYS.PROFILE, initialTeacherProfile),
  saveProfile: (data: TeacherProfile) => setItem(KEYS.PROFILE, data),

  getClasses: (): SchoolClass[] => getItem(KEYS.CLASSES, initialClasses),
  saveClasses: (data: SchoolClass[]) => setItem(KEYS.CLASSES, data),

  getStudents: (): Student[] => getItem(KEYS.STUDENTS, initialStudents),
  saveStudents: (data: Student[]) => setItem(KEYS.STUDENTS, data),

  getAttendance: (): AttendanceRecord[] => getItem(KEYS.ATTENDANCE, initialAttendance),
  saveAttendance: (data: AttendanceRecord[]) => setItem(KEYS.ATTENDANCE, data),

  getGrades: (): GradeRecord[] => getItem(KEYS.GRADES, initialGrades),
  saveGrades: (data: GradeRecord[]) => setItem(KEYS.GRADES, data),

  getCompetencies: (): CompetencyRecord[] => getItem(KEYS.COMPETENCIES, initialCompetencies),
  saveCompetencies: (data: CompetencyRecord[]) => setItem(KEYS.COMPETENCIES, data),

  getLogbook: (): LogbookEntry[] => getItem(KEYS.LOGBOOK, initialLogbook),
  saveLogbook: (data: LogbookEntry[]) => setItem(KEYS.LOGBOOK, data),

  getTimetable: (): TimetableEntry[] => getItem(KEYS.TIMETABLE, initialTimetable),
  saveTimetable: (data: TimetableEntry[]) => setItem(KEYS.TIMETABLE, data),

  getSupplies: (): SupplyItem[] => getItem(KEYS.SUPPLIES, initialSupplies),
  saveSupplies: (data: SupplyItem[]) => setItem(KEYS.SUPPLIES, data),

  getDiscipline: (): DisciplineRecord[] => getItem(KEYS.DISCIPLINE, initialDiscipline),
  saveDiscipline: (data: DisciplineRecord[]) => setItem(KEYS.DISCIPLINE, data),

  getExams: (): NationalExamRecord[] => getItem(KEYS.EXAMS, initialExamRecords),
  saveExams: (data: NationalExamRecord[]) => setItem(KEYS.EXAMS, data),
  getNationalExams: (): NationalExamRecord[] => getItem(KEYS.EXAMS, initialExamRecords),
  saveNationalExams: (data: NationalExamRecord[]) => setItem(KEYS.EXAMS, data),

  getFinance: (): FinancialTransaction[] => getItem(KEYS.FINANCE, initialFinancialTransactions),
  saveFinance: (data: FinancialTransaction[]) => setItem(KEYS.FINANCE, data),
  getFinances: (): FinancialTransaction[] => getItem(KEYS.FINANCE, initialFinancialTransactions),
  saveFinances: (data: FinancialTransaction[]) => setItem(KEYS.FINANCE, data),

  getCurriculum: (): CurriculumChapter[] => getItem(KEYS.CURRICULUM, initialCurriculumChapters),
  saveCurriculum: (data: CurriculumChapter[]) => setItem(KEYS.CURRICULUM, data),

  getQuestions: (): SinglePhraseQuestion[] => getItem(KEYS.QUESTIONS, initialSinglePhraseQuestions),
  saveQuestions: (data: SinglePhraseQuestion[]) => setItem(KEYS.QUESTIONS, data),

  getTheme: (): 'light' | 'dark' => getItem(KEYS.THEME, 'light'),
  saveTheme: (theme: 'light' | 'dark') => setItem(KEYS.THEME, theme),

  getAuthSession: (): boolean => getItem(KEYS.AUTH, false),
  saveAuthSession: (isAuthenticated: boolean) => setItem(KEYS.AUTH, isAuthenticated),

  resetAllToDefault: () => {
    localStorage.clear();
    location.reload();
  },
};

/**
 * Calcul Strict des Mentions Officielles (MENA-ETFP Guinée)
 * Insuffisant (<10), Passable (10-12), Assez Bien (12-14), Bien (14-16), Très Bien (>=16)
 */
export function getMention(score: number): { text: string; colorClass: string; badgeBg: string } {
  if (isNaN(score) || score === undefined || score === null) {
    return { text: 'N/A', colorClass: 'text-gray-500', badgeBg: 'bg-gray-100 text-gray-700' };
  }
  if (score < 10) {
    return { text: 'Insuffisant', colorClass: 'text-red-600 dark:text-red-400 font-semibold', badgeBg: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300' };
  }
  if (score < 12) {
    return { text: 'Passable', colorClass: 'text-amber-600 dark:text-amber-400 font-semibold', badgeBg: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' };
  }
  if (score < 14) {
    return { text: 'Assez Bien', colorClass: 'text-blue-600 dark:text-blue-400 font-semibold', badgeBg: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' };
  }
  if (score < 16) {
    return { text: 'Bien', colorClass: 'text-emerald-600 dark:text-emerald-400 font-semibold', badgeBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' };
  }
  return { text: 'Très Bien', colorClass: 'text-purple-600 dark:text-purple-400 font-bold', badgeBg: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' };
}

/**
 * Helper to compute student average score for a period
 */
export function computeStudentAverage(
  studentId: string,
  classGrades: GradeRecord[],
  period?: string
): { average: number; totalCoef: number; count: number } {
  const filtered = classGrades.filter(
    (g) => g.studentId === studentId && (!period || g.period === period)
  );

  if (filtered.length === 0) return { average: 0, totalCoef: 0, count: 0 };

  let weightedSum = 0;
  let totalCoef = 0;

  filtered.forEach((g) => {
    weightedSum += g.score * g.coefficient;
    totalCoef += g.coefficient;
  });

  const average = totalCoef > 0 ? Number((weightedSum / totalCoef).toFixed(2)) : 0;
  return { average, totalCoef, count: filtered.length };
}

/**
 * Format GNF Currency
 */
export function formatGNF(amount: number): string {
  return new Intl.NumberFormat('fr-GN', {
    style: 'currency',
    currency: 'GNF',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}
