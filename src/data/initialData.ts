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

export const initialTeacherProfile: TeacherProfile = {
  fullName: 'Direction / Censeur Général',
  title: 'Directeur Général Adjoint / Censeur',
  institution: 'Établissement Scolaire',
  ministry: "Ministère de l'Éducation Nationale et de l'Alphabétisation (MENA)",
  academicYear: '2026-2027',
  phone: '',
  email: '',
  subjects: [],
  city: 'Conakry',
  country: 'République de Guinée',
  pinCode: '',
  isLocked: false,
};

export const initialClasses: SchoolClass[] = [];

export const initialStudents: Student[] = [];

export const initialAttendance: AttendanceRecord[] = [];

export const initialGrades: GradeRecord[] = [];

export const initialCompetencies: CompetencyRecord[] = [];

export const initialLogbook: LogbookEntry[] = [];

export const initialTimetable: TimetableEntry[] = [];

export const initialSupplies: SupplyItem[] = [];

export const initialDiscipline: DisciplineRecord[] = [];

export const initialExamRecords: NationalExamRecord[] = [];

export const initialFinancialTransactions: FinancialTransaction[] = [];

export const initialCurriculumChapters: CurriculumChapter[] = [];

export const initialSinglePhraseQuestions: SinglePhraseQuestion[] = [];
