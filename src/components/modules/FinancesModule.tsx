import React, { useState } from 'react';
import { FinanceTransaction } from '../../types';
import { Storage, formatGNF } from '../../utils/storage';
import { DollarSign, Plus, Trash2, ArrowUpRight, ArrowDownRight, CreditCard, PieChart } from 'lucide-react';

interface FinancesModuleProps {
  finances: FinanceTransaction[];
  onFinancesChange: (updated: FinanceTransaction[]) => void;
}

export const FinancesModule: React.FC<FinancesModuleProps> = ({ finances, onFinancesChange }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newTrans, setNewTrans] = useState<Partial<FinanceTransaction>>({
    type: 'Recette',
    category: 'Scolarité',
    date: new Date().toISOString().split('T')[0],
    amountGNF: 250000,
  });

  const totalInflow = finances
    .filter((f) => f.type === 'Recette')
    .reduce((acc, f) => acc + f.amountGNF, 0);

  const totalOutflow = finances
    .filter((f) => f.type === 'Dépense')
    .reduce((acc, f) => acc + f.amountGNF, 0);

  const netBalance = totalInflow - totalOutflow;

  const handleSaveTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrans.description || !newTrans.amountGNF) return;

    const created: FinanceTransaction = {
      id: `fin-${Date.now()}`,
      type: newTrans.type as 'Recette' | 'Dépense',
      category: newTrans.category || 'Pédagogie',
      amountGNF: Number(newTrans.amountGNF),
      date: newTrans.date || new Date().toISOString().split('T')[0],
      description: newTrans.description,
      recordedBy: 'M. Joseph SAGNO',
    };

    const updated = [created, ...finances];
    Storage.saveFinances(updated);
    onFinancesChange(updated);
    setIsCreating(false);
  };

  const handleDelete = (id: string) => {
    const updated = finances.filter((f) => f.id !== id);
    Storage.saveFinances(updated);
    onFinancesChange(updated);
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <DollarSign className="text-emerald-600" size={22} />
            Gestion Financière et Comptabilité Pédagogique (GNF)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Émargement des frais de scolarité, achat de réactifs de laboratoire et fournitures de cours.
          </p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-2"
        >
          <Plus size={16} /> Enregistrer un Mouvement
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex justify-between text-xs text-slate-500 font-medium">
            <span>Total Recettes Encaissement</span>
            <ArrowUpRight className="text-emerald-600" size={18} />
          </div>
          <div className="text-xl font-black text-emerald-600">{formatGNF(totalInflow)}</div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex justify-between text-xs text-slate-500 font-medium">
            <span>Total Dépenses Matériel</span>
            <ArrowDownRight className="text-red-600" size={18} />
          </div>
          <div className="text-xl font-black text-red-600">{formatGNF(totalOutflow)}</div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex justify-between text-xs text-slate-500 font-medium">
            <span>Solde Net de Caisse</span>
            <CreditCard className="text-blue-600" size={18} />
          </div>
          <div className="text-xl font-black text-blue-600">{formatGNF(netBalance)}</div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Désignation / Motif</th>
                <th className="px-4 py-3">Catégorie</th>
                <th className="px-4 py-3">Montant (GNF)</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {finances.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono text-slate-500">{item.date}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        item.type === 'Recette'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                      }`}
                    >
                      {item.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{item.description}</td>
                  <td className="px-4 py-3 font-semibold text-slate-500">{item.category}</td>
                  <td
                    className={`px-4 py-3 font-bold ${
                      item.type === 'Recette' ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {item.type === 'Recette' ? '+' : '-'} {formatGNF(item.amountGNF)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Saisir une Opération Comptable
            </h3>
            <form onSubmit={handleSaveTransaction} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Type d'opération</label>
                <select
                  value={newTrans.type || 'Recette'}
                  onChange={(e) => setNewTrans({ ...newTrans, type: e.target.value as any })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                >
                  <option value="Recette">Recette (Encaissement Scolarité / Subvention)</option>
                  <option value="Dépense">Dépense (Achat Matériel / Labo / Fascicules)</option>
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Désignation de la Transaction *</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Versement scolarité Tranche 1, Achat acide chlorhydrique"
                  value={newTrans.description || ''}
                  onChange={(e) => setNewTrans({ ...newTrans, description: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Montant en Francs Guinéens (GNF) *</label>
                <input
                  type="number"
                  step="25000"
                  required
                  value={newTrans.amountGNF || 100000}
                  onChange={(e) => setNewTrans({ ...newTrans, amountGNF: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold text-emerald-600 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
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
