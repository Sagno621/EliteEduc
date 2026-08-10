import React, { useState } from 'react';
import { SchoolClass, Student } from '../../types';
import { Storage } from '../../utils/storage';
import {
  School,
  Plus,
  Search,
  Edit3,
  Trash2,
  Users,
  CheckCircle2,
  Building2,
  BookOpen,
  Printer,
  Download,
  Filter,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

interface ClassModuleProps {
  classes: SchoolClass[];
  students: Student[];
  activeClassId: string;
  setActiveClassId: (id: string) => void;
  onClassesChange: (classes: SchoolClass[]) => void;
  onNavigateToStudents?: (classId: string) => void;
}

export const ClassModule: React.FC<ClassModuleProps> = ({
  classes,
  students,
  activeClassId,
  setActiveClassId,
  onClassesChange,
  onNavigateToStudents,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [cycleFilter, setCycleFilter] = useState<'all' | 'primaire' | 'college' | 'lycee'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  
  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Partial<SchoolClass> | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Helper functions
  const getStudentsForClass = (classId: string) => {
    return students.filter((s) => s.classId === classId);
  };

  const getGenderStats = (classStudents: Student[]) => {
    const boys = classStudents.filter((s) => s.gender === 'M').length;
    const girls = classStudents.filter((s) => s.gender === 'F').length;
    return { boys, girls, total: classStudents.length };
  };

  // Filtering
  const filteredClasses = classes.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.level.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.series && c.series.toLowerCase().includes(searchTerm.toLowerCase())) ||
      c.room.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.mainTeacher.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (cycleFilter === 'primaire') {
      const isPrimaire =
        c.level.includes('1ère') ||
        c.level.includes('2ème') ||
        c.level.includes('3ème') ||
        c.level.includes('4ème') ||
        c.level.includes('5ème') ||
        c.level.includes('6ème') ||
        c.level.toLowerCase().includes('primaire') ||
        c.level.toLowerCase().includes('élémentaire') ||
        c.level.toLowerCase().includes('cp') ||
        c.level.toLowerCase().includes('ce') ||
        c.level.toLowerCase().includes('cm');
      return isPrimaire;
    }

    if (cycleFilter === 'college') {
      const isCollege =
        c.level.includes('7') ||
        c.level.includes('8') ||
        c.level.includes('9') ||
        c.level.includes('10') ||
        c.level.toLowerCase().includes('collège');
      return isCollege;
    }

    if (cycleFilter === 'lycee') {
      const isLycee =
        c.level.includes('11') ||
        c.level.includes('12') ||
        c.level.toLowerCase().includes('terminale') ||
        c.level.toLowerCase().includes('lycée');
      return isLycee;
    }

    return true;
  });

  // Calculate Overall Statistics
  const totalClasses = classes.length;
  const totalStudents = students.length;
  const avgStudentsPerClass = totalClasses > 0 ? Math.round(totalStudents / totalClasses) : 0;
  const totalRooms = new Set(classes.map((c) => c.room)).size;

  // Save or Update Class
  const handleSaveClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClass?.name) return;

    let updatedClasses: SchoolClass[];
    if (editingClass.id) {
      // Edit mode
      updatedClasses = classes.map((c) =>
        c.id === editingClass.id ? ({ ...c, ...editingClass } as SchoolClass) : c
      );
    } else {
      // Create mode
      const newClass: SchoolClass = {
        id: `cls-${Date.now()}`,
        name: editingClass.name || 'Nouvelle Classe',
        level: editingClass.level || 'Terminale',
        series: editingClass.series || 'Sciences Mathématiques',
        academicYear: editingClass.academicYear || '2026-2027',
        room: editingClass.room || 'Salle M-01',
        mainTeacher: editingClass.mainTeacher || 'Responsable de Classe',
      };
      updatedClasses = [...classes, newClass];
      setActiveClassId(newClass.id);
    }

    Storage.saveClasses(updatedClasses);
    onClassesChange(updatedClasses);
    setIsModalOpen(false);
    setEditingClass(null);
  };

  // Delete Class
  const handleDeleteClass = (id: string) => {
    const updated = classes.filter((c) => c.id !== id);
    Storage.saveClasses(updated);
    onClassesChange(updated);

    if (activeClassId === id) {
      if (updated.length > 0) {
        setActiveClassId(updated[0].id);
      } else {
        setActiveClassId('');
      }
    }
    setDeleteConfirmId(null);
  };

  // Open Create Modal
  const openCreateModal = () => {
    setEditingClass({
      name: '',
      level: 'Terminale',
      series: 'Sciences Mathématiques',
      academicYear: '2026-2027',
      room: 'Salle 101',
      mainTeacher: 'Prof. Responsable',
    });
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (c: SchoolClass) => {
    setEditingClass({ ...c });
    setIsModalOpen(true);
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['ID,Nom de la Classe,Niveau,Série,Salle,Prof. Responsable,Effectif Total'];
    const rows = classes.map((c) => {
      const count = getStudentsForClass(c.id).length;
      return `"${c.id}","${c.name}","${c.level}","${c.series || ''}","${c.room}","${c.mainTeacher}",${count}`;
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Classes_MENA_ETFP_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-700 via-teal-800 to-slate-900 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-200 text-xs font-bold uppercase tracking-wider mb-1">
            <School size={16} /> Structure Pédagogique & Administrative • MENA-ETFP
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Gestion des Classes Établissement
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 max-w-2xl">
            Configurez les divisions, attribuez les salles de cours, affectez les professeurs responsables et suivez la répartition par genre des effectifs scolaires.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={openCreateModal}
            className="px-4 py-2.5 bg-white text-emerald-900 hover:bg-emerald-50 text-xs font-extrabold rounded-xl shadow-lg transition flex items-center gap-2 active:scale-95"
          >
            <Plus size={16} className="text-emerald-700" /> Nouvelle Classe
          </button>
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2.5 bg-emerald-800/60 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl border border-emerald-500/30 transition flex items-center gap-1.5"
            title="Exporter la liste des classes en CSV"
          >
            <Download size={15} /> Exporter
          </button>
          <button
            onClick={() => window.print()}
            className="px-3 py-2.5 bg-emerald-800/60 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl border border-emerald-500/30 transition flex items-center gap-1.5"
            title="Imprimer"
          >
            <Printer size={15} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <School size={24} />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Classes</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{totalClasses}</div>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">Division active</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-xl">
            <Users size={24} />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Élèves</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{totalStudents}</div>
            <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">Toutes classes confondues</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 rounded-xl">
            <UserCheck size={24} />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Moyenne par Classe</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{avgStudentsPerClass}</div>
            <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">Élèves / Division</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-50 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 rounded-xl">
            <Building2 size={24} />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Salles Occupées</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{totalRooms}</div>
            <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">Salles de classe</span>
          </div>
        </div>
      </div>

      {/* Search & Filtering Controls */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher une classe, salle, prof..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 transition"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto flex-wrap">
          {/* Cycle Filters */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <button
              onClick={() => setCycleFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                cycleFilter === 'all'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Tous ({classes.length})
            </button>
            <button
              onClick={() => setCycleFilter('primaire')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                cycleFilter === 'primaire'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Primaire
            </button>
            <button
              onClick={() => setCycleFilter('college')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                cycleFilter === 'college'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Collège
            </button>
            <button
              onClick={() => setCycleFilter('lycee')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                cycleFilter === 'lycee'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Lycée
            </button>
          </div>

          {/* View mode toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Cartes
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Tableau
            </button>
          </div>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredClasses.map((c) => {
            const classStudents = getStudentsForClass(c.id);
            const { boys, girls, total } = getGenderStats(classStudents);
            const isActive = c.id === activeClassId;

            return (
              <div
                key={c.id}
                className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border transition shadow-sm hover:shadow-md relative flex flex-col justify-between ${
                  isActive
                    ? 'border-emerald-500 dark:border-emerald-500 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  {/* Top Header Badge & Active Tag */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[11px] font-extrabold uppercase border border-emerald-200 dark:border-emerald-800">
                      {c.level} {c.series ? `• ${c.series}` : ''}
                    </span>

                    {isActive ? (
                      <span className="flex items-center gap-1 text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 size={12} /> Active
                      </span>
                    ) : (
                      <button
                        onClick={() => setActiveClassId(c.id)}
                        className="text-[11px] font-bold text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
                      >
                        Sélectionner
                      </button>
                    )}
                  </div>

                  {/* Class Name */}
                  <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                    {c.name}
                  </h3>

                  {/* Room & Teacher info */}
                  <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                      <Building2 size={14} className="text-slate-400 shrink-0" />
                      <span>Salle : <strong className="text-slate-900 dark:text-slate-100">{c.room}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <UserCheck size={14} className="text-slate-400 shrink-0" />
                      <span>Prof. Responsable : <strong className="text-slate-900 dark:text-slate-100">{c.mainTeacher}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookOpen size={14} className="text-slate-400 shrink-0" />
                      <span>Année Scolaire : <strong className="text-slate-900 dark:text-slate-100">{c.academicYear}</strong></span>
                    </div>
                  </div>

                  {/* Student Stats Box */}
                  <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                      <span className="flex items-center gap-1.5">
                        <Users size={14} className="text-emerald-600" />
                        Effectif Total : {total} élève(s)
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <div className="bg-white dark:bg-slate-900 p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-center">
                        Garçons : <strong className="text-blue-600 dark:text-blue-400 font-bold">{boys}</strong>
                      </div>
                      <div className="bg-white dark:bg-slate-900 p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-center">
                        Filles : <strong className="text-pink-600 dark:text-pink-400 font-bold">{girls}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  {onNavigateToStudents && (
                    <button
                      onClick={() => {
                        setActiveClassId(c.id);
                        onNavigateToStudents(c.id);
                      }}
                      className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      Voir les élèves <ArrowRight size={13} />
                    </button>
                  )}

                  <div className="flex items-center gap-1.5 ml-auto">
                    <button
                      onClick={() => openEditModal(c)}
                      className="p-1.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                      title="Modifier la classe"
                    >
                      <Edit3 size={15} />
                    </button>

                    {deleteConfirmId === c.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDeleteClass(c.id)}
                          className="px-2 py-1 bg-red-600 text-white text-[10px] font-bold rounded-lg"
                        >
                          Oui
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-2 py-1 bg-slate-200 text-slate-700 text-[10px] font-bold rounded-lg"
                        >
                          Non
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(c.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                        title="Supprimer la classe"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {filteredClasses.length === 0 && (
            <div className="col-span-full p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800">
              <School size={36} className="mx-auto text-slate-400 mb-3" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">Aucune classe trouvée</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Essayez d'ajuster vos filtres de recherche ou créez une nouvelle classe.
              </p>
              <button
                onClick={openCreateModal}
                className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl shadow transition"
              >
                + Ajouter une Classe
              </button>
            </div>
          )}
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300 border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 font-bold uppercase text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Nom de la Classe</th>
                <th className="px-4 py-3">Niveau & Série</th>
                <th className="px-4 py-3">Salle</th>
                <th className="px-4 py-3">Prof. Responsable</th>
                <th className="px-4 py-3 text-center">Effectif (M/F)</th>
                <th className="px-4 py-3 text-center">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {filteredClasses.map((c) => {
                const classStudents = getStudentsForClass(c.id);
                const { boys, girls, total } = getGenderStats(classStudents);
                const isActive = c.id === activeClassId;

                return (
                  <tr key={c.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                    <td className="px-4 py-3 font-extrabold text-slate-900 dark:text-white">
                      {c.name}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px]">
                        {c.level} {c.series ? `(${c.series})` : ''}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold">{c.room}</td>
                    <td className="px-4 py-3">{c.mainTeacher}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="font-bold text-slate-900 dark:text-white">{total}</span>{' '}
                      <span className="text-[10px] text-slate-400">({boys}G / {girls}F)</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {isActive ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                          Active
                        </span>
                      ) : (
                        <button
                          onClick={() => setActiveClassId(c.id)}
                          className="text-[10px] text-slate-400 hover:text-emerald-600 font-bold"
                        >
                          Définir active
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(c)}
                          className="p-1 text-slate-400 hover:text-emerald-600"
                          title="Modifier"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={() => handleDeleteClass(c.id)}
                          className="p-1 text-slate-400 hover:text-red-600"
                          title="Supprimer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Add / Edit Class */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 text-slate-800 dark:text-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <School size={18} className="text-emerald-600" />
                {editingClass?.id ? 'Modifier la Classe' : 'Créer une Nouvelle Classe'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveClass} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Nom de la classe *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Terminale Sciences Mathématiques A, 10ème Année B"
                  value={editingClass?.name || ''}
                  onChange={(e) => setEditingClass({ ...editingClass, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Niveau scolaire
                  </label>
                  <select
                    value={editingClass?.level || 'Terminale'}
                    onChange={(e) => setEditingClass({ ...editingClass, level: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100"
                  >
                    <optgroup label="--- Enseignement Primaire ---">
                      <option value="1ère Année (CP1)">1ère Année (CP1)</option>
                      <option value="2ème Année (CP2)">2ème Année (CP2)</option>
                      <option value="3ème Année (CE1)">3ème Année (CE1)</option>
                      <option value="4ème Année (CE2)">4ème Année (CE2)</option>
                      <option value="5ème Année (CM1)">5ème Année (CM1)</option>
                      <option value="6ème Année (CEE)">6ème Année (CEE / CM2)</option>
                    </optgroup>
                    <optgroup label="--- Enseignement Collège ---">
                      <option value="7ème Année">7ème Année (Collège)</option>
                      <option value="8ème Année">8ème Année (Collège)</option>
                      <option value="9ème Année">9ème Année (Collège)</option>
                      <option value="10ème Année">10ème Année (Brevet / BEPC)</option>
                    </optgroup>
                    <optgroup label="--- Enseignement Lycée ---">
                      <option value="11ème Année">11ème Année (Lycée)</option>
                      <option value="12ème Année">12ème Année (Lycée)</option>
                      <option value="Terminale">Terminale (Baccalauréat)</option>
                      <option value="CAP / BT">CAP / BT (Technique)</option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Série / Option
                  </label>
                  <select
                    value={editingClass?.series || 'Sciences Mathématiques'}
                    onChange={(e) => setEditingClass({ ...editingClass, series: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100"
                  >
                    <option value="Élémentaire">Enseignement Élémentaire (Primaire)</option>
                    <option value="Générale">Générale (Collège)</option>
                    <option value="Sciences Mathématiques">Sciences Mathématiques (SM)</option>
                    <option value="Sciences Expérimentales">Sciences Expérimentales (SE)</option>
                    <option value="Sciences Sociales">Sciences Sociales (SS)</option>
                    <option value="Littéraire">Littéraire / Langues</option>
                    <option value="Technique & Pro">Technique & Professionnelle</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Salle de classe
                  </label>
                  <input
                    type="text"
                    placeholder="ex: Salle M-01"
                    value={editingClass?.room || ''}
                    onChange={(e) => setEditingClass({ ...editingClass, room: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Année Scolaire
                  </label>
                  <input
                    type="text"
                    placeholder="2026-2027"
                    value={editingClass?.academicYear || '2026-2027'}
                    onChange={(e) => setEditingClass({ ...editingClass, academicYear: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Professeur Principal / Responsable de Classe
                </label>
                <input
                  type="text"
                  placeholder="Nom du Professeur Responsable"
                  value={editingClass?.mainTeacher || ''}
                  onChange={(e) => setEditingClass({ ...editingClass, mainTeacher: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-200 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl shadow-lg transition"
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
