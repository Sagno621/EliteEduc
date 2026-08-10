import React, { useState } from 'react';
import { SupplyItem, SupplyCategory, SupplyStatus } from '../../types';
import { Storage, formatGNF } from '../../utils/storage';
import { Package, Plus, Trash2, Edit, CheckCircle2, AlertCircle, ShoppingCart } from 'lucide-react';

interface SuppliesModuleProps {
  supplies: SupplyItem[];
  onSuppliesChange: (updated: SupplyItem[]) => void;
}

export const SuppliesModule: React.FC<SuppliesModuleProps> = ({ supplies, onSuppliesChange }) => {
  const [editingItem, setEditingItem] = useState<Partial<SupplyItem> | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem?.name) return;

    let updated: SupplyItem[];
    if (isCreating) {
      const newItem: SupplyItem = {
        id: `sup-${Date.now()}`,
        name: editingItem.name,
        category: (editingItem.category as SupplyCategory) || 'Laboratoire',
        quantity: editingItem.quantity || 1,
        requiredQuantity: editingItem.requiredQuantity || 1,
        status: (editingItem.status as SupplyStatus) || 'En stock',
        unitPriceGNF: editingItem.unitPriceGNF || 50000,
        notes: editingItem.notes || '',
      };
      updated = [...supplies, newItem];
    } else {
      updated = supplies.map((s) => (s.id === editingItem.id ? ({ ...s, ...editingItem } as SupplyItem) : s));
    }

    Storage.saveSupplies(updated);
    onSuppliesChange(updated);
    setEditingItem(null);
    setIsCreating(false);
  };

  const handleDeleteItem = (id: string) => {
    const updated = supplies.filter((s) => s.id !== id);
    Storage.saveSupplies(updated);
    onSuppliesChange(updated);
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Package className="text-emerald-600" size={22} />
            Inventaire des Fournitures et Matériel Pédagogique
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Suivi des équipements de laboratoire, microscopes, réactifs de chimie, fascicules et consommables.
          </p>
        </div>

        <button
          onClick={() => {
            setIsCreating(true);
            setEditingItem({
              name: '',
              category: 'Laboratoire',
              quantity: 5,
              requiredQuantity: 10,
              status: 'À commander',
              unitPriceGNF: 150000,
            });
          }}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-2"
        >
          <Plus size={16} /> Ajouter un Équipement
        </button>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Matériel / Fourniture</th>
                <th className="px-4 py-3">Catégorie</th>
                <th className="px-4 py-3">Quantité en Stock / Requise</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Prix Unitaire Est. (GNF)</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {supplies.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                    {item.name}
                    {item.notes && <div className="text-[10px] text-slate-400 font-normal">{item.notes}</div>}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">{item.category}</td>
                  <td className="px-4 py-3 font-mono font-bold">
                    {item.quantity} / {item.requiredQuantity}
                  </td>
                  <td className="px-4 py-3">
                    {item.status === 'En stock' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <CheckCircle2 size={12} /> En Stock
                      </span>
                    )}
                    {item.status === 'À commander' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        <ShoppingCart size={12} /> À commander
                      </span>
                    )}
                    {item.status === 'Reçu' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                        <CheckCircle2 size={12} /> Reçu
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-600">{formatGNF(item.unitPriceGNF)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => {
                          setIsCreating(false);
                          setEditingItem(item);
                        }}
                        className="p-1.5 text-slate-500 hover:text-blue-600 rounded"
                      >
                        <Edit size={15} />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Item Modal */}
      {(isCreating || editingItem) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isCreating ? 'Ajouter un Équipement' : "Modifier l'Équipement"}
            </h3>
            <form onSubmit={handleSaveItem} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Désignation du Matériel *</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Eprouvettes 250mL, Oscilloscope"
                  value={editingItem?.name || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Catégorie</label>
                <select
                  value={editingItem?.category || 'Laboratoire'}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value as any })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="Laboratoire">Laboratoire</option>
                  <option value="Pédagogique">Pédagogique</option>
                  <option value="Fourniture Élève">Fourniture Élève</option>
                  <option value="Bureautique">Bureautique</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium mb-1">Quantité Actuelle</label>
                  <input
                    type="number"
                    value={editingItem?.quantity || 1}
                    onChange={(e) => setEditingItem({ ...editingItem, quantity: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Quantité Requise</label>
                  <input
                    type="number"
                    value={editingItem?.requiredQuantity || 1}
                    onChange={(e) => setEditingItem({ ...editingItem, requiredQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Statut du Stock</label>
                <select
                  value={editingItem?.status || 'En stock'}
                  onChange={(e) => setEditingItem({ ...editingItem, status: e.target.value as any })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="En stock">En stock</option>
                  <option value="À commander">À commander</option>
                  <option value="Reçu">Reçu</option>
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Prix Unitaire Est. (GNF)</label>
                <input
                  type="number"
                  step="5000"
                  value={editingItem?.unitPriceGNF || 0}
                  onChange={(e) => setEditingItem({ ...editingItem, unitPriceGNF: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold text-emerald-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setIsCreating(false);
                  }}
                  className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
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
