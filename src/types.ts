export type ThemeMode = 'light' | 'dark';

export type ModuleType =
  | 'settings'
  | 'classes'
  | 'students'
  | 'stats'
  | 'enrollment'
  | 'attendance'
  | 'timetable'
  | 'supplies'
  | 'discipline'
  | 'grades'
  | 'competencies'
  | 'bulletin'
  | 'security'
  | 'national_exams'
  | 'finances'
  | 'curriculum'
  | 'questions';

export type ModuleId = ModuleType;

export interface TeacherProfile {
  fullName: string;
  title: string;
  institution: string;
  ministry: string;
  academicYear: string;
  phone: string;
  email: string;
  password?: string;
  subjects: string[];
  city: string;
  country: string;
  pinCode?: string;
  isLocked?: boolean;
}

export interface SchoolClass {
  id: string;
  name: string; // e.g. "Terminale SM", "10ème Année A"
  level: string; // e.g. "Terminale", "10ème Année", "11ème Année"
  series?: string; // e.g. "SM", "SE", "SS", "Générale"
  academicYear: string;
  room: string;
  mainTeacher: string;
}

export type StudentStatus = 'Nouveau' | 'Ancien' | 'Redoublant' | 'Transfert';
export type PaymentStatus = 'Payé' | 'Partiel' | 'En attente';

export interface Student {
  id: string;
  classId: string;
  matricule: string;
  lastName: string;
  firstName: string;
  gender: 'M' | 'F';
  birthDate: string;
  birthPlace: string;
  guardianName: string;
  guardianPhone: string;
  status: StudentStatus;
  paymentStatus: PaymentStatus;
  paidAmountGNF: number;
  totalFeeGNF: number;
  address: string;
  photoUrl?: string;
  conductNote?: string;
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Excused';

export interface AttendanceRecord {
  id: string;
  classId: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  justification?: string;
}

export type PeriodType = 'Trimestre 1' | 'Trimestre 2' | 'Trimestre 3';

export interface GradeRecord {
  id: string;
  classId: string;
  studentId: string;
  subject: string; // e.g. "Physique", "Chimie", "Mathématiques"
  period: PeriodType;
  evaluationName: string; // e.g. "Contrôle 1", "Composition"
  score: number; // 0 - 20
  coefficient: number;
  date: string;
}

export type CompetencyLevel = 'Acquis' | 'En cours' | 'Non acquis';

export interface CompetencyRecord {
  id: string;
  classId: string;
  studentId: string;
  subject: string;
  domain: string;
  competenceName: string;
  status: CompetencyLevel;
  comment?: string;
}

export interface LogbookEntry {
  id: string;
  classId: string;
  subject: string;
  date: string;
  timeSlot: string;
  chapter: string;
  content: string; // Course details
  homework?: string;
  curriculumSynced: boolean;
}

export interface TimetableEntry {
  id: string;
  classId: string;
  day: 'Lundi' | 'Mardi' | 'Mercredi' | 'Jeudi' | 'Vendredi' | 'Samedi';
  timeSlot: string; // e.g. "08h00 - 10h00"
  subject: string;
  room: string;
}

export type SupplyCategory = 'Pédagogique' | 'Laboratoire' | 'Fourniture Élève' | 'Bureautique';
export type SupplyStatus = 'En stock' | 'À commander' | 'Reçu';

export interface SupplyItem {
  id: string;
  name: string;
  category: SupplyCategory;
  quantity: number;
  requiredQuantity: number;
  status: SupplyStatus;
  unitPriceGNF: number;
  notes?: string;
}

export type DisciplineType = 'Avertissement' | 'Blâme' | 'Encouragement' | 'Félicitation' | 'Exclusion temporaire';

export interface DisciplineRecord {
  id: string;
  classId: string;
  studentId: string;
  date: string;
  type: DisciplineType;
  motif: string;
  sanctionOrReward: string;
}

export type ExamType = 'BAC Unique' | 'BEPC' | 'BACCALAUREAT UNIQUE' | 'CEE';
export type ExamReadiness = 'Prêt' | 'En progrès' | 'À renforcer';

export interface NationalExamRecord {
  id: string;
  studentId: string;
  classId?: string;
  examType: ExamType;
  tableNumber: string; // N° Table officiel
  series?: string; // SM, SE, SS, 10ème
  mockGrade1?: number; // BAC/BEPC Blanc 1
  mockGrade2?: number; // BAC/BEPC Blanc 2
  readiness?: ExamReadiness;
  examCenter?: string;
  centerName?: string;
  pvNumber?: string;
  anonymityCode?: string;
  status?: string;
}

export type TransactionType = 'Entrée' | 'Sortie' | 'Recette' | 'Dépense';

export interface FinancialTransaction {
  id: string;
  date: string;
  type: TransactionType;
  category: string;
  amountGNF: number;
  description: string;
  reference?: string;
  recordedBy?: string;
}

export type FinanceTransaction = FinancialTransaction;

export interface CurriculumChapter {
  id: string;
  classId?: string;
  subject: string;
  level?: string; // e.g. "Terminale SM", "10ème Année"
  chapterNumber: number;
  title: string;
  totalHours?: number;
  completedHours?: number;
  status?: string;
  lessons?: string[];
  objectives?: string;
  progress?: number;
  lastTaughtDate?: string;
  homeworkAssigned?: string;
}

export interface SinglePhraseQuestion {
  id: string;
  subject: string;
  level: string;
  chapter: string;
  question: string; // Single phrase open question ONLY
  points: number;
  guidedSolution: string;
  dateAdded: string;
}

