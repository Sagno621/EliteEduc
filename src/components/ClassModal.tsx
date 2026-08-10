import React, { useState } from 'react';
import { SchoolClass } from '../types';
import { Storage } from '../utils/storage';
import { Plus, Trash2, Edit2, ShieldAlert, Check } from 'lucide-react';

interface ClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  classes: SchoolClass[];
  onClassesChange: (updatedClasses: SchoolClass[]) => void;
  activeClassId: string;
  setActiveClassId: (id: string) => void;
}

export const ClassModal: React.FC<ClassModalProps> = ({
  isOpen,
  onClose,
  classes,
  onClassesChange,
  activeClassId,
  setActiveClassId,
}) => {
  const [editingClass, setEditingClass] = useState<Partial<SchoolClass> | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClass?.name) return;

    let newClasses: SchoolClass[];
    if (isCreating) {
      const created: SchoolClass = {
        id: `cls-${Date.now()}`,
        name: editingClass.name || 'Nouvelle Classe',
        level: editingClass.level || 'Terminale',
        series: editingClass.series || 'Sciences Mathématiques',
        academicYear: editingClass.academicYear || '2026-2027',
        room: editingClass.room || 'Salle M-01',
        mainTeacher: editingClass.mainTeacher || 'M. Joseph SAGNO',
      };
      newClasses = [...classes, created];
      setActiveClassId(created.id);
    } else {
      newClasses = classes.map((c) =>
        c.id === editingClass.id ? ({ ...c, ...editingClass } as SchoolClass) : c
      );
    }

    Storage.saveClasses(newClasses);
    onClassesChange(newClasses);
    setEditingClass(null);
    setIsCreating(false);
  };

  const handleDelete = (id: string) => {
    const updated = classes.filter((c) => c.id !== id);
    Storage.saveClasses(updated);

    // Also remove or clean references if needed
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 text-slate-800 dark:text-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-6">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-full bg-emerald-500"></span>
              Gestion Dynamique des Classes
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Création, édition et suppression instantanée avec persistance automatique.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold px-2 py-1 rounded"
          >
            ✕
          </button>
        </div>

        {/* Action Bar */}
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {classes.length} classe(s) disponible(s)
          </span>
          <button
            onClick={() => {
              setIsCreating(true);
              setEditingClass({
                name: '',
                level: 'Terminale',
                series: 'Sciences Mathématiques',
                academicYear: '2026-2027',
                room: 'Salle M-01',
                mainTeacher: 'M. Joseph SAGNO',
              });
            }}
            className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition shadow-sm"
          >
            <Plus size={16} /> Nouvelle Classe
          </button>
        </div>

        {/* Edit or Create Form */}
        {(isCreating || editingClass) && (
          <form onSubmit={handleSave} className="mb-6 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-4">
            <h3 className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              {isCreating ? 'Ajouter une Classe' : 'Modifier la Classe'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Nom de la classe *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Terminale SM, 10ème Année A"
                  value={editingClass?.name || ''}
                  onChange={(e) => setEditingClass({ ...editingClass, name: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Niveau / Degré
                </label>
                <input
                  type="text"
                  placeholder="ex: Terminale, 10ème Année"
                  value={editingClass?.level || ''}
                  onChange={(e) => setEditingClass({ ...editingClass, level: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Série / Option
                </label>
                <input
                  type="text"
                  placeholder="ex: Sciences Mathématiques, SE, SS"
                  value={editingClass?.series || ''}
                  onChange={(e) => setEditingClass({ ...editingClass, series: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Salle de classe
                </label>
                <input
                  type="text"
                  placeholder="ex: Salle M-01"
                  value={editingClass?.room || ''}
                  onChange={(e) => setEditingClass({ ...editingClass, room: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditingClass(null);
                  setIsCreating(false);
                }}
                className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg flex items-center gap-1 shadow"
              >
                <Check size={14} /> Enregistrer
              </button>
            </div>
          </form>
        )}

        {/* Classes Table */}
        <div className="space-y-2">
          {classes.map((cls) => (
            <div
              key={cls.id}
              className={`p-3 rounded-xl border flex items-center justify-between transition ${
                activeClassId === cls.id
                  ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-white text-base">
                    {cls.name}
                  </span>
                  {activeClassId === cls.id && (
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300 rounded-full">
                      Active
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Série : <span className="font-medium text-slate-700 dark:text-slate-300">{cls.series || 'N/A'}</span> • Salle : {cls.room}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveClassId(cls.id)}
                  className={`px-3 py-1 text-xs rounded-lg font-medium border transition ${
                    activeClassId === cls.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  Sélectionner
                </button>
                <button
                  onClick={() => {
                    setIsCreating(false);
                    setEditingClass(cls);
                  }}
                  className="p-1.5 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Modifier"
                >
                  <Edit2 size={16} />
                </button>
                {deleteConfirmId === cls.id ? (
                  <div className="flex items-center gap-1 bg-red-100 dark:bg-red-900/40 p-1 rounded-lg">
                    <span className="text-[10px] text-red-700 dark:text-red-300 font-bold px-1">
                      Confirmer ?
                    </span>
                    <button
                      onClick={() => handleDelete(cls.id)}
                      className="px-2 py-0.5 bg-red-600 text-white text-[10px] rounded font-bold hover:bg-red-700"
                    >
                      Oui
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-2 py-0.5 bg-slate-300 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-[10px] rounded"
                    >
                      Non
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteConfirmId(cls.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                    title="Supprimer la classe"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-xl text-sm font-medium hover:bg-slate-300 dark:hover:bg-slate-700 transition"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
