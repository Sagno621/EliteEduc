import React, { useState, useEffect } from 'react';
import {
  ModuleType,
  TeacherProfile,
  SchoolClass,
  Student,
  GradeRecord,
  AttendanceRecord,
  TimetableEntry,
  SupplyItem,
  DisciplineRecord,
  CompetencyRecord,
  NationalExamRecord,
  FinanceTransaction,
  CurriculumChapter,
} from './types';
import { Storage } from './utils/storage';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ClassModal } from './components/ClassModal';
import { LoginScreen } from './components/LoginScreen';

// Modules imports
import { ClassModule } from './components/modules/ClassModule';
import { SettingsModule } from './components/modules/SettingsModule';
import { StudentListModule } from './components/modules/StudentListModule';
import { StatisticsModule } from './components/modules/StatisticsModule';
import { EnrollmentModule } from './components/modules/EnrollmentModule';
import { AttendanceModule } from './components/modules/AttendanceModule';
import { TimetableModule } from './components/modules/TimetableModule';
import { SuppliesModule } from './components/modules/SuppliesModule';
import { DisciplineModule } from './components/modules/DisciplineModule';
import { GradesModule } from './components/modules/GradesModule';
import { CompetencyModule } from './components/modules/CompetencyModule';
import { ReportCardModule } from './components/modules/ReportCardModule';
import { SecurityModule } from './components/modules/SecurityModule';
import { NationalExamsModule } from './components/modules/NationalExamsModule';
import { FinancesModule } from './components/modules/FinancesModule';
import { CurriculumModule } from './components/modules/CurriculumModule';
import { QuestionBankModule } from './components/modules/QuestionBankModule';

import { Lock, Unlock, KeyRound } from 'lucide-react';

export function App() {
  const [activeModule, setActiveModule] = useState<ModuleType>('students');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [activeClassId, setActiveClassId] = useState<string>('');
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [enteredPin, setEnteredPin] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [isClassModalOpen, setIsClassModalOpen] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(Storage.getAuthSession());

  // Core Data State
  const [profile, setProfile] = useState<TeacherProfile>(Storage.getProfile());
  const [classes, setClasses] = useState<SchoolClass[]>(Storage.getClasses());
  const [students, setStudents] = useState<Student[]>(Storage.getStudents());
  const [grades, setGrades] = useState<GradeRecord[]>(Storage.getGrades());
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(Storage.getAttendance());
  const [timetable, setTimetable] = useState<TimetableEntry[]>(Storage.getTimetable());
  const [supplies, setSupplies] = useState<SupplyItem[]>(Storage.getSupplies());
  const [discipline, setDiscipline] = useState<DisciplineRecord[]>(Storage.getDiscipline());
  const [competencies, setCompetencies] = useState<CompetencyRecord[]>(Storage.getCompetencies());
  const [nationalExams, setNationalExams] = useState<NationalExamRecord[]>(Storage.getNationalExams());
  const [finances, setFinances] = useState<FinanceTransaction[]>(Storage.getFinances());
  const [curriculum, setCurriculum] = useState<CurriculumChapter[]>(Storage.getCurriculum());

  // Auto-Save Indicators
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Auto-save effect for all data
  useEffect(() => {
    setIsSaving(true);
    Storage.saveProfile(profile);
    Storage.saveClasses(classes);
    Storage.saveStudents(students);
    Storage.saveGrades(grades);
    Storage.saveAttendance(attendance);
    Storage.saveTimetable(timetable);
    Storage.saveSupplies(supplies);
    Storage.saveDiscipline(discipline);
    Storage.saveCompetencies(competencies);
    Storage.saveNationalExams(nationalExams);
    Storage.saveFinances(finances);
    Storage.saveCurriculum(curriculum);

    const timer = setTimeout(() => {
      setIsSaving(false);
      const now = new Date();
      setLastSavedTime(
        `${now.getHours().toString().padStart(2, '0')}:${now
          .getMinutes()
          .toString()
          .padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [
    profile,
    classes,
    students,
    grades,
    attendance,
    timetable,
    supplies,
    discipline,
    competencies,
    nationalExams,
    finances,
    curriculum,
  ]);

  const handleManualSave = () => {
    setIsSaving(true);
    Storage.saveProfile(profile);
    Storage.saveClasses(classes);
    Storage.saveStudents(students);
    Storage.saveGrades(grades);
    Storage.saveAttendance(attendance);
    Storage.saveTimetable(timetable);
    Storage.saveSupplies(supplies);
    Storage.saveDiscipline(discipline);
    Storage.saveCompetencies(competencies);
    Storage.saveNationalExams(nationalExams);
    Storage.saveFinances(finances);
    Storage.saveCurriculum(curriculum);

    setTimeout(() => {
      setIsSaving(false);
      const now = new Date();
      setLastSavedTime(
        `${now.getHours().toString().padStart(2, '0')}:${now
          .getMinutes()
          .toString()
          .padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
      );
    }, 200);
  };

  // Set default active class on mount
  useEffect(() => {
    if (classes.length > 0 && !activeClassId) {
      setActiveClassId(classes[0].id);
    }
  }, [classes]);

  // Dark mode effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredPin === profile.pinCode) {
      setIsLocked(false);
      setEnteredPin('');
      setPinError('');
    } else {
      setPinError('Code PIN incorrect. Veuillez réessayer.');
    }
  };

  const handleCreateClass = (newClass: SchoolClass) => {
    const updated = [...classes, newClass];
    Storage.saveClasses(updated);
    setClasses(updated);
    setActiveClassId(newClass.id);
  };

  const handleLoginSuccess = (updatedProfile?: TeacherProfile) => {
    if (updatedProfile) {
      setProfile(updatedProfile);
    }
    setIsAuthenticated(true);
    Storage.saveAuthSession(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    Storage.saveAuthSession(false);
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} transition-colors duration-200`}>
      {/* Login Screen Portal */}
      {!isAuthenticated && (
        <LoginScreen profile={profile} onLoginSuccess={handleLoginSuccess} />
      )}
      {/* Lock Screen Overlay */}
      {isLocked && profile.pinCode ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4">
          <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-800 p-8 shadow-2xl text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-600/20 text-emerald-400 mx-auto flex items-center justify-center">
              <Lock size={32} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-white">Application Verrouillée</h2>
              <p className="text-xs text-slate-400 mt-1">Saisissez votre code PIN pour déverrouiller "Logiciel Direction & Censeur Élite Guinée"</p>
            </div>

            {pinError && (
              <div className="p-2.5 bg-red-950/60 text-red-400 rounded-xl text-xs font-bold border border-red-800/40">
                {pinError}
              </div>
            )}

            <form onSubmit={handleUnlock} className="space-y-4">
              <input
                type="password"
                maxLength={8}
                autoFocus
                placeholder="• • • •"
                value={enteredPin}
                onChange={(e) => setEnteredPin(e.target.value)}
                className="w-full text-center text-2xl tracking-widest font-mono font-bold py-3 bg-slate-800 border border-slate-700 rounded-2xl text-white focus:outline-none focus:border-emerald-500"
              />

              <button
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-2xl shadow-lg transition flex items-center justify-center gap-2"
              >
                <Unlock size={16} /> Déverrouiller
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {/* Main Application Layout */}
      <div className="flex min-h-screen">
        {/* Sidebar Navigation */}
        <Sidebar
          activeModule={activeModule}
          setActiveModule={setActiveModule}
          teacherName={profile.fullName}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <Header
            profile={profile}
            classes={classes}
            activeClassId={activeClassId}
            onSelectClass={setActiveClassId}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode(!darkMode)}
            onLockApp={() => {
              if (profile.pinCode) setIsLocked(true);
              else setActiveModule('security');
            }}
            onLogout={handleLogout}
            onOpenAddClassModal={() => setIsClassModalOpen(true)}
            lastSavedTime={lastSavedTime}
            isSaving={isSaving}
            onManualSave={handleManualSave}
          />

          <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
            {activeModule === 'classes' && (
              <ClassModule
                classes={classes}
                students={students}
                activeClassId={activeClassId}
                setActiveClassId={setActiveClassId}
                onClassesChange={setClasses}
                onNavigateToStudents={(classId) => {
                  setActiveClassId(classId);
                  setActiveModule('students');
                }}
              />
            )}

            {activeModule === 'settings' && (
              <SettingsModule profile={profile} onProfileUpdate={setProfile} />
            )}

            {activeModule === 'students' && (
              <StudentListModule
                students={students}
                classes={classes}
                activeClassId={activeClassId}
                onStudentsChange={setStudents}
              />
            )}

            {activeModule === 'stats' && (
              <StatisticsModule
                students={students}
                classes={classes}
                grades={grades}
                attendance={attendance}
                activeClassId={activeClassId}
              />
            )}

            {activeModule === 'enrollment' && (
              <EnrollmentModule
                students={students}
                classes={classes}
                activeClassId={activeClassId}
                onStudentsChange={setStudents}
              />
            )}

            {activeModule === 'attendance' && (
              <AttendanceModule
                students={students}
                classes={classes}
                attendance={attendance}
                activeClassId={activeClassId}
                onAttendanceChange={setAttendance}
              />
            )}

            {activeModule === 'timetable' && (
              <TimetableModule
                timetable={timetable}
                classes={classes}
                activeClassId={activeClassId}
                onTimetableChange={setTimetable}
              />
            )}

            {activeModule === 'supplies' && (
              <SuppliesModule supplies={supplies} onSuppliesChange={setSupplies} />
            )}

            {activeModule === 'discipline' && (
              <DisciplineModule
                discipline={discipline}
                students={students}
                classes={classes}
                activeClassId={activeClassId}
                onDisciplineChange={setDiscipline}
              />
            )}

            {activeModule === 'grades' && (
              <GradesModule
                grades={grades}
                students={students}
                classes={classes}
                activeClassId={activeClassId}
                onGradesChange={setGrades}
              />
            )}

            {activeModule === 'competencies' && (
              <CompetencyModule
                competencies={competencies}
                students={students}
                classes={classes}
                activeClassId={activeClassId}
                onCompetenciesChange={setCompetencies}
              />
            )}

            {activeModule === 'bulletin' && (
              <ReportCardModule
                students={students}
                classes={classes}
                grades={grades}
                profile={profile}
                activeClassId={activeClassId}
              />
            )}

            {activeModule === 'security' && (
              <SecurityModule
                profile={profile}
                onProfileUpdate={setProfile}
                onLockApp={() => setIsLocked(true)}
              />
            )}

            {activeModule === 'national_exams' && (
              <NationalExamsModule
                exams={nationalExams}
                students={students}
                classes={classes}
                activeClassId={activeClassId}
                onExamsChange={setNationalExams}
              />
            )}

            {activeModule === 'finances' && (
              <FinancesModule finances={finances} onFinancesChange={setFinances} />
            )}

            {activeModule === 'curriculum' && (
              <CurriculumModule
                curriculum={curriculum}
                classes={classes}
                activeClassId={activeClassId}
                onCurriculumChange={setCurriculum}
              />
            )}

            {activeModule === 'questions' && <QuestionBankModule />}
          </main>
        </div>
      </div>

      {/* Class Creation Modal */}
      {isClassModalOpen && (
        <ClassModal
          isOpen={isClassModalOpen}
          onClose={() => setIsClassModalOpen(false)}
          onCreateClass={handleCreateClass}
        />
      )}
    </div>
  );
}

export default App;
