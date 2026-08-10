import React, { useState } from 'react';
import { Student, SchoolClass } from '../../types';
import { Storage, formatGNF } from '../../utils/storage';
import { UserCheck, Search, DollarSign, CheckCircle2, Clock, AlertTriangle, Edit } from 'lucide-react';

interface EnrollmentModuleProps {
  students: Student[];
  classes: SchoolClass[];
  activeClassId: string;
  onStudentsChange: (updated: Student[]) => void;
}

export const EnrollmentModule: React.FC<EnrollmentModuleProps> = ({
  students,
  classes,
  activeClassId,
  onStudentsChange,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingPayment, setEditingPayment] = useState<Student | null>(null);
  const [amountInput, setAmountInput] = useState<number>(0);

  const filtered = students.filter((s) => {
    const matchesClass = activeClassId ? s.classId === activeClassId : true;
    const matchesSearch =
      `${s.lastName} ${s.firstName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.matricule.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesClass && matchesSearch;
  });

  const totalExpectedGNF = filtered.reduce((acc, curr) => acc + (curr.totalFeeGNF || 2500000), 0);
  const totalCollectedGNF = filtered.reduce((acc, curr) => acc + (curr.paidAmountGNF || 0), 0);
  const totalRemainingGNF = totalExpectedGNF - totalCollectedGNF;

  const handleUpdatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPayment) return;

    const newPaid = Math.min(editingPayment.totalFeeGNF || 2500000, amountInput);
    let newStatus: 'Payé' | 'Partiel' | 'En attente' = 'En attente';
    if (newPaid >= (editingPayment.totalFeeGNF || 2500000)) {
      newStatus = 'Payé';
    } else if (newPaid > 0) {
      newStatus = 'Partiel';
    }

    const updated = students.map((s) =>
      s.id === editingPayment.id
        ? { ...s, paidAmountGNF: newPaid, paymentStatus: newStatus }
        : s
    );

    Storage.saveStudents(updated);
    onStudentsChange(updated);
    setEditingPayment(null);
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <UserCheck className="text-emerald-600" size={22} />
            Suivi des Inscriptions et Règlements
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Contrôle des statuts d'inscription (Nouveaux, Anciens, Redoublants) et émargement des droits de scolarité en Francs Guinéens (GNF).
          </p>
        </div>
      </div>

      {/* Financial Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60">
          <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">Recouvrement Effectué</span>
          <div className="text-xl font-black text-emerald-800 dark:text-emerald-300 mt-1">
            {formatGNF(totalCollectedGNF)}
          </div>
          <p className="text-[10px] text-emerald-600 mt-1">
            {Math.round((totalCollectedGNF / (totalExpectedGNF || 1)) * 100)}% du total attendu
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60">
          <span className="text-xs text-amber-700 dark:text-amber-400 font-medium">Reste à Recouvrer</span>
          <div className="text-xl font-black text-amber-800 dark:text-amber-300 mt-1">
            {formatGNF(totalRemainingGNF)}
          </div>
          <p className="text-[10px] text-amber-600 mt-1">Relances tuteurs requises</p>
        </div>

        <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60">
          <span className="text-xs text-blue-700 dark:text-blue-400 font-medium">Budget Total Attendu</span>
          <div className="text-xl font-black text-blue-800 dark:text-blue-300 mt-1">
            {formatGNF(totalExpectedGNF)}
          </div>
          <p className="text-[10px] text-blue-600 mt-1">Base de calcul pour la classe</p>
        </div>
      </div>

      {/* Filter */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Filtrer par nom ou matricule..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Matricule</th>
                <th className="px-4 py-3">Élève</th>
                <th className="px-4 py-3">Statut Pédagogique</th>
                <th className="px-4 py-3">Paiement Scolarité</th>
                <th className="px-4 py-3">Montant Payé (GNF)</th>
                <th className="px-4 py-3">Reste Dû</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((std) => {
                const total = std.totalFeeGNF || 2500000;
                const paid = std.paidAmountGNF || 0;
                const rest = Math.max(0, total - paid);

                return (
                  <tr key={std.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono font-semibold text-emerald-600">{std.matricule}</td>
                    <td className="px-4 py-3 font-bold">{std.lastName} {std.firstName}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded font-semibold bg-slate-100 dark:bg-slate-800">
                        {std.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {std.paymentStatus === 'Payé' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          <CheckCircle2 size={12} /> Soldé
                        </span>
                      )}
                      {std.paymentStatus === 'Partiel' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          <Clock size={12} /> Partiel
                        </span>
                      )}
                      {std.paymentStatus === 'En attente' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300">
                          <AlertTriangle size={12} /> Non réglé
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-emerald-700 dark:text-emerald-400">
                      {formatGNF(paid)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-red-600 dark:text-red-400">
                      {formatGNF(rest)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          setEditingPayment(std);
                          setAmountInput(paid);
                        }}
                        className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium rounded-lg flex items-center gap-1 text-[11px] ml-auto"
                      >
                        <Edit size={13} /> Saisir Règlement
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Payment Modal */}
      {editingPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Émargement de Règlement — {editingPayment.lastName} {editingPayment.firstName}
            </h3>
            <form onSubmit={handleUpdatePayment} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Montant récapitulatif payé (GNF)</label>
                <input
                  type="number"
                  step="50000"
                  max={editingPayment.totalFeeGNF || 2500000}
                  value={amountInput}
                  onChange={(e) => setAmountInput(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-emerald-600"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Montant total de scolarité fixé : {formatGNF(editingPayment.totalFeeGNF || 2500000)}
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPayment(null)}
                  className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 text-white font-bold rounded-lg shadow"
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
