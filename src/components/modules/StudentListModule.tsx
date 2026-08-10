import React, { useState } from 'react';
import { Student, SchoolClass } from '../../types';
import { Storage } from '../../utils/storage';
import {
  Users,
  UserPlus,
  Search,
  Trash2,
  Edit,
  Eye,
  Printer,
  FileSpreadsheet,
  Check,
  X,
  Phone,
  MapPin,
  Calendar,
  Award,
} from 'lucide-react';

interface StudentListModuleProps {
  students: Student[];
  classes: SchoolClass[];
  activeClassId: string;
  onStudentsChange: (updated: Student[]) => void;
}

export const StudentListModule: React.FC<StudentListModuleProps> = ({
  students,
  classes,
  activeClassId,
  onStudentsChange,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [editingStudent, setEditingStudent] = useState<Partial<Student> | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Filter students
  const filteredStudents = students.filter((s) => {
    const matchesClass = activeClassId ? s.classId === activeClassId : true;
    const matchesSearch =
      `${s.lastName} ${s.firstName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.matricule.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.guardianName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesClass && matchesSearch;
  });

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent?.lastName || !editingStudent?.firstName) return;

    let updated: Student[];
    if (isCreating) {
      const newStudent: Student = {
        id: `std-${Date.now()}`,
        classId: editingStudent.classId || activeClassId || (classes[0]?.id || 'cls-tsm'),
        matricule: editingStudent.matricule || `MENA-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        lastName: editingStudent.lastName.toUpperCase(),
        firstName: editingStudent.firstName,
        gender: (editingStudent.gender as 'M' | 'F') || 'M',
        birthDate: editingStudent.birthDate || '2008-01-01',
        birthPlace: editingStudent.birthPlace || 'Conakry',
        guardianName: editingStudent.guardianName || 'Tuteur Légal',
        guardianPhone: editingStudent.guardianPhone || '+224 620 00 00 00',
        status: editingStudent.status || 'Nouveau',
        paymentStatus: editingStudent.paymentStatus || 'Payé',
        paidAmountGNF: editingStudent.paidAmountGNF || 2500000,
        totalFeeGNF: editingStudent.totalFeeGNF || 2500000,
        address: editingStudent.address || 'Conakry',
        conductNote: editingStudent.conductNote || 'Élève discipliné',
      };
      updated = [newStudent, ...students];
    } else {
      updated = students.map((s) =>
        s.id === editingStudent.id ? ({ ...s, ...editingStudent } as Student) : s
      );
    }

    Storage.saveStudents(updated);
    onStudentsChange(updated);
    setEditingStudent(null);
    setIsCreating(false);
  };

  const handleDeleteStudent = (id: string) => {
    if (confirm('Voulez-vous vraiment supprimer cet élève du registre ?')) {
      const updated = students.filter((s) => s.id !== id);
      Storage.saveStudents(updated);
      onStudentsChange(updated);
    }
  };

  const activeClassName = classes.find((c) => c.id === activeClassId)?.name || 'Toutes les classes';

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <Users size={20} />
            </span>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Répertoire des Élèves — {activeClassName}
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Gestion complète des fiches individuelles, matricules officiels MENA-ETFP et contacts des tuteurs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setIsCreating(true);
              setEditingStudent({
                classId: activeClassId || classes[0]?.id,
                gender: 'M',
                status: 'Nouveau',
                paymentStatus: 'Payé',
                paidAmountGNF: 2500000,
                totalFeeGNF: 2500000,
              });
            }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-2"
          >
            <UserPlus size={16} /> Inscrire un Élève
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher nom, prénom, matricule, tuteur..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Affichage de <span className="font-bold text-emerald-600 dark:text-emerald-400">{filteredStudents.length}</span> élève(s) sur {students.length}
        </div>
      </div>

      {/* Student Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase tracking-wider font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Matricule</th>
                <th className="px-4 py-3">Élève (Nom & Prénoms)</th>
                <th className="px-4 py-3">Sexe</th>
                <th className="px-4 py-3">Classe</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Tuteur & Contact</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Aucun élève trouvé pour ces critères.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((std) => {
                  const studentClass = classes.find((c) => c.id === std.classId);
                  return (
                    <tr key={std.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      <td className="px-4 py-3 font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                        {std.matricule}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                        {std.lastName} {std.firstName}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                            std.gender === 'F'
                              ? 'bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                          }`}
                        >
                          {std.gender}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {studentClass ? studentClass.name : 'N/A'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                          {std.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800 dark:text-slate-200">{std.guardianName}</div>
                        <div className="text-[10px] text-slate-500">{std.guardianPhone}</div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setSelectedStudent(std)}
                            className="p-1.5 text-slate-500 hover:text-emerald-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Voir Fiche"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            onClick={() => {
                              setIsCreating(false);
                              setEditingStudent(std);
                            }}
                            className="p-1.5 text-slate-500 hover:text-blue-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Modifier"
                          >
                            <Edit size={15} />
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(std.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20"
                            title="Supprimer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit / Create Student Modal */}
      {(isCreating || editingStudent) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {isCreating ? 'Inscrire un Nouvel Élève' : "Modifier la Fiche Élève"}
              </h3>
              <button
                onClick={() => {
                  setEditingStudent(null);
                  setIsCreating(false);
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Nom de famille *</label>
                  <input
                    type="text"
                    required
                    placeholder="ex: CAMARA, DIALLO"
                    value={editingStudent?.lastName || ''}
                    onChange={(e) => setEditingStudent({ ...editingStudent, lastName: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Prénom(s) *</label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Ibrahima Sory"
                    value={editingStudent?.firstName || ''}
                    onChange={(e) => setEditingStudent({ ...editingStudent, firstName: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Matricule Officiel</label>
                  <input
                    type="text"
                    placeholder="ex: MENA-2026-8901"
                    value={editingStudent?.matricule || ''}
                    onChange={(e) => setEditingStudent({ ...editingStudent, matricule: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Classe d'affectation</label>
                  <select
                    value={editingStudent?.classId || ''}
                    onChange={(e) => setEditingStudent({ ...editingStudent, classId: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.series})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Genre</label>
                  <select
                    value={editingStudent?.gender || 'M'}
                    onChange={(e) => setEditingStudent({ ...editingStudent, gender: e.target.value as 'M' | 'F' })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="M">Masculin (M)</option>
                    <option value="F">Féminin (F)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Date de Naissance</label>
                  <input
                    type="date"
                    value={editingStudent?.birthDate || ''}
                    onChange={(e) => setEditingStudent({ ...editingStudent, birthDate: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Lieu de Naissance</label>
                  <input
                    type="text"
                    placeholder="ex: Conakry, Labé, Kankan"
                    value={editingStudent?.birthPlace || ''}
                    onChange={(e) => setEditingStudent({ ...editingStudent, birthPlace: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Nom du Tuteur Légal</label>
                  <input
                    type="text"
                    placeholder="ex: M. Ousmane Camara"
                    value={editingStudent?.guardianName || ''}
                    onChange={(e) => setEditingStudent({ ...editingStudent, guardianName: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Téléphone du Tuteur</label>
                  <input
                    type="text"
                    placeholder="ex: +224 621 00 00 00"
                    value={editingStudent?.guardianPhone || ''}
                    onChange={(e) => setEditingStudent({ ...editingStudent, guardianPhone: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Statut d'inscription</label>
                  <select
                    value={editingStudent?.status || 'Nouveau'}
                    onChange={(e) => setEditingStudent({ ...editingStudent, status: e.target.value as any })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="Nouveau">Nouveau</option>
                    <option value="Ancien">Ancien</option>
                    <option value="Redoublant">Redoublant</option>
                    <option value="Transfert">Transfert</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setEditingStudent(null);
                    setIsCreating(false);
                  }}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-800 rounded-xl"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-xl shadow"
                >
                  Enregistrer l'Élève
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Student Detail Modal (Fiche Individuelle) */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white font-black text-lg flex items-center justify-center shadow">
                  {selectedStudent.firstName[0]}
                  {selectedStudent.lastName[0]}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {selectedStudent.lastName} {selectedStudent.firstName}
                  </h3>
                  <p className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                    {selectedStudent.matricule}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <span className="text-slate-400 block text-[10px]">Genre :</span>
                <span className="font-semibold">{selectedStudent.gender === 'M' ? 'Masculin' : 'Féminin'}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <span className="text-slate-400 block text-[10px]">Classe :</span>
                <span className="font-semibold">
                  {classes.find((c) => c.id === selectedStudent.classId)?.name || 'N/A'}
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <span className="text-slate-400 block text-[10px]">Naissance :</span>
                <span className="font-semibold">{selectedStudent.birthDate} ({selectedStudent.birthPlace})</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <span className="text-slate-400 block text-[10px]">Statut :</span>
                <span className="font-semibold text-emerald-600">{selectedStudent.status}</span>
              </div>
              <div className="col-span-2 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <span className="text-slate-400 block text-[10px]">Tuteur Légal :</span>
                <span className="font-semibold">{selectedStudent.guardianName} ({selectedStudent.guardianPhone})</span>
              </div>
              <div className="col-span-2 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <span className="text-slate-400 block text-[10px]">Appréciation Disciplinaire :</span>
                <span className="italic text-slate-700 dark:text-slate-300">{selectedStudent.conductNote || 'Aucune observation enregistrée'}</span>
              </div>
            </div>

            <div className="pt-3 flex justify-end">
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
