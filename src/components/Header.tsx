import React from 'react';
import { TeacherProfile, SchoolClass } from '../types';
import {
  Sun,
  Moon,
  Printer,
  Lock,
  Layers,
  ShieldCheck,
  Plus,
  LogOut,
  Save,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

interface HeaderProps {
  profile: TeacherProfile;
  classes: SchoolClass[];
  activeClassId: string;
  onSelectClass: (id: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onLockApp: () => void;
  onLogout?: () => void;
  onOpenAddClassModal: () => void;
  lastSavedTime?: string | null;
  isSaving?: boolean;
  onManualSave?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  classes,
  activeClassId,
  onSelectClass,
  darkMode,
  onToggleDarkMode,
  onLockApp,
  onLogout,
  onOpenAddClassModal,
  lastSavedTime,
  isSaving,
  onManualSave,
}) => {
  const currentClass = classes.find((c) => c.id === activeClassId);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 md:px-8 flex items-center justify-between transition-colors no-print">
      {/* Left Title & Official Badge */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-8 w-2 flex-col rounded-full overflow-hidden shadow-xs shrink-0">
          <div className="h-1/3 bg-red-600"></div>
          <div className="h-1/3 bg-amber-400"></div>
          <div className="h-1/3 bg-emerald-600"></div>
        </div>

        <div className="truncate">
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-800 dark:text-slate-100 truncate">
              {profile.fullName}
            </h1>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-bold rounded uppercase tracking-wider border border-emerald-200/60 dark:border-emerald-800/60 shrink-0">
              <ShieldCheck size={12} className="mr-1 text-emerald-600 dark:text-emerald-400" /> Officiel MENA
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
            {profile.institution} • Année : <span className="font-semibold text-emerald-700 dark:text-emerald-400">{profile.academicYear}</span>
          </p>
        </div>
      </div>

      {/* Right Action Controls */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Auto-Save Status Badge */}
        <div
          onClick={onManualSave}
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 rounded-xl text-[11px] font-bold text-emerald-800 dark:text-emerald-300 cursor-pointer hover:bg-emerald-100 dark:hover:bg-emerald-900 transition"
          title="Sauvegarde automatique en temps réel dans le navigateur (Cliquez pour forcer la sauvegarde)"
        >
          {isSaving ? (
            <RefreshCw size={13} className="animate-spin text-emerald-600 dark:text-emerald-400" />
          ) : (
            <CheckCircle2 size={13} className="text-emerald-600 dark:text-emerald-400" />
          )}
          <span>
            {isSaving
              ? 'Sauvegarde...'
              : lastSavedTime
              ? `Auto-Sauvegardé ${lastSavedTime}`
              : 'Sauvegarde Auto Active'}
          </span>
        </div>

        {/* Class Selector Dropdown / Add Class */}
        <div className="relative flex items-center gap-1.5 bg-slate-100/80 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
          <Layers size={14} className="ml-2 text-emerald-600 dark:text-emerald-400 hidden xs:inline" />
          <select
            value={activeClassId}
            onChange={(e) => onSelectClass(e.target.value)}
            className="bg-transparent text-xs font-bold text-slate-800 dark:text-slate-200 py-1 px-2 focus:outline-none cursor-pointer"
          >
            {classes.length === 0 ? (
              <option value="">Aucune Classe</option>
            ) : (
              classes.map((cls) => (
                <option key={cls.id} value={cls.id} className="dark:bg-slate-900 font-normal">
                  {cls.name} ({cls.totalStudents || 0} él.)
                </option>
              ))
            )}
          </select>
          <button
            onClick={onOpenAddClassModal}
            className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition text-xs font-semibold flex items-center gap-1"
            title="Ajouter une classe"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Print A4 */}
        <button
          onClick={() => window.print()}
          className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition"
          title="Imprimer / Exporter A4"
        >
          <Printer size={16} />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={onToggleDarkMode}
          className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition"
          title={darkMode ? 'Passer en Mode Jour' : 'Passer en Mode Nuit'}
        >
          {darkMode ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-slate-600" />}
        </button>

        {/* Lock App */}
        <button
          onClick={onLockApp}
          className="p-2 text-slate-400 hover:text-amber-600 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition"
          title="Verrouiller l'accès"
        >
          <Lock size={16} />
        </button>

        {/* Logout */}
        {onLogout && (
          <button
            onClick={onLogout}
            className="p-2 text-slate-400 hover:text-red-600 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition"
            title="Se Déconnecter"
          >
            <LogOut size={16} />
          </button>
        )}
      </div>
    </header>
  );
};
