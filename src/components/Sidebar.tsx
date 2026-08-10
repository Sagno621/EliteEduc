import React, { useState } from 'react';
import { ModuleType } from '../types';
import {
  Settings,
  Users,
  BarChart3,
  UserCheck,
  CalendarCheck,
  Clock,
  Package,
  Shield,
  Award,
  CheckSquare,
  FileText,
  Key,
  GraduationCap,
  Wallet,
  BookOpen,
  HelpCircle,
  Menu,
  X,
  Search,
  Sparkles,
  School,
} from 'lucide-react';

interface SidebarProps {
  activeModule: ModuleType;
  setActiveModule: (module: ModuleType) => void;
  teacherName?: string;
}

interface MenuItem {
  id: ModuleType;
  label: string;
  icon: React.ElementType;
  badge?: string;
  category: 'Pédagogie & Élèves' | 'Évaluation & Suivi' | 'Examens & Pro' | 'Administration';
}

export const menuItems: MenuItem[] = [
  // Pédagogie & Élèves
  { id: 'classes', label: 'Gestion des Classes', icon: School, badge: 'Structure', category: 'Pédagogie & Élèves' },
  { id: 'students', label: 'Liste des Élèves', icon: Users, category: 'Pédagogie & Élèves' },
  { id: 'attendance', label: "Cahier d'Appel", icon: CalendarCheck, category: 'Pédagogie & Élèves' },
  { id: 'enrollment', label: 'Inscriptions', icon: UserCheck, category: 'Pédagogie & Élèves' },
  { id: 'timetable', label: 'Emploi du Temps', icon: Clock, category: 'Pédagogie & Élèves' },

  // Évaluation & Suivi
  { id: 'grades', label: 'Notes & Moyennes', icon: Award, category: 'Évaluation & Suivi' },
  { id: 'competencies', label: 'Suivi Compétences', icon: CheckSquare, category: 'Évaluation & Suivi' },
  { id: 'bulletin', label: 'Bulletins A4', icon: FileText, category: 'Évaluation & Suivi' },
  { id: 'discipline', label: 'Vie Scolaire', icon: Shield, category: 'Évaluation & Suivi' },

  // Examens & Pro
  { id: 'national_exams', label: 'Examens Nationaux', icon: GraduationCap, badge: 'Officiel', category: 'Examens & Pro' },
  { id: 'curriculum', label: 'Programmes & Cahier', icon: BookOpen, badge: 'Sync', category: 'Examens & Pro' },
  { id: 'questions', label: 'Banque de Sujets', icon: HelpCircle, badge: 'IA', category: 'Examens & Pro' },
  { id: 'finances', label: 'Gestion Financière', icon: Wallet, category: 'Examens & Pro' },

  // Administration
  { id: 'stats', label: 'Tableau & Statistiques', icon: BarChart3, category: 'Administration' },
  { id: 'supplies', label: 'Fournitures & Matériel', icon: Package, category: 'Administration' },
  { id: 'settings', label: 'Profil Direction / DDG', icon: Settings, category: 'Administration' },
  { id: 'security', label: 'Sécurité & PIN', icon: Key, category: 'Administration' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  setActiveModule,
  teacherName = 'Direction / Censeur',
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  const filteredItems = menuItems.filter((item) =>
    item.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categories = Array.from(new Set(menuItems.map((item) => item.category)));

  return (
    <>
      {/* Mobile Menu Floating Toggle */}
      <button
        onClick={() => setIsOpenMobile(!isOpenMobile)}
        className="lg:hidden fixed bottom-5 right-5 z-50 p-3.5 bg-emerald-600 text-white rounded-full shadow-2xl hover:bg-emerald-700 transition-transform active:scale-95"
        aria-label="Toggle Navigation"
      >
        {isOpenMobile ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Backdrop for mobile */}
      {isOpenMobile && (
        <div
          onClick={() => setIsOpenMobile(false)}
          className="lg:hidden fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-300 ease-in-out no-print ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Header App Brand */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-extrabold text-xl shadow-md shadow-emerald-600/20">
              G
            </div>
            <div>
              <h1 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none mb-1">
                MENA-ETFP
              </h1>
              <p className="text-sm font-black text-emerald-800 dark:text-emerald-400 leading-none tracking-tight">
                ELITE GUINÉE
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-4 py-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Rechercher un module..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-500 transition"
            />
          </div>
        </div>

        {/* Navigation Categories */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-4 custom-scrollbar">
          {categories.map((cat) => {
            const itemsInCat = filteredItems.filter((i) => i.category === cat);
            if (itemsInCat.length === 0) return null;

            return (
              <div key={cat} className="space-y-1">
                <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5 px-2">
                  {cat}
                </div>
                <div className="space-y-0.5">
                  {itemsInCat.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeModule === item.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveModule(item.id);
                          setIsOpenMobile(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
                          isActive
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-bold border border-emerald-200/60 dark:border-emerald-800/60 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <Icon
                            size={16}
                            className={isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}
                          />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {item.badge && (
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-tight ${
                              isActive
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* User Footer Profile Card */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center justify-center border border-emerald-200 dark:border-emerald-800">
              {teacherName.split(' ').map((n) => n[0]).slice(0, 2).join('') || 'GN'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                {teacherName}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                Année 2026-2027
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
