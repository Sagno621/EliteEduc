import React, { useState } from 'react';
import { TimetableEntry, SchoolClass } from '../../types';
import { Storage } from '../../utils/storage';
import { Clock, Plus, Trash2, MapPin, BookOpen, Calendar } from 'lucide-react';

interface TimetableModuleProps {
  timetable: TimetableEntry[];
  classes: SchoolClass[];
  activeClassId: string;
  onTimetableChange: (updated: TimetableEntry[]) => void;
}

const days: Array<'Lundi' | 'Mardi' | 'Mercredi' | 'Jeudi' | 'Vendredi' | 'Samedi'> = [
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
];

const timeSlots = [
  '08h00 - 10h00',
  '10h15 - 12h15',
  '12h15 - 14h00',
  '14h00 - 16h00',
  '16h00 - 17h30',
];

export const TimetableModule: React.FC<TimetableModuleProps> = ({
  timetable,
  classes,
  activeClassId,
  onTimetableChange,
}) => {
  const [editingSlot, setEditingSlot] = useState<Partial<TimetableEntry> | null>(null);

  const filtered = activeClassId
    ? timetable.filter((t) => t.classId === activeClassId)
    : timetable;

  const handleSaveSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot?.subject || !editingSlot?.day || !editingSlot?.timeSlot) return;

    const newSlot: TimetableEntry = {
      id: editingSlot.id || `tt-${Date.now()}`,
      classId: editingSlot.classId || activeClassId || (classes[0]?.id || 'cls-tsm'),
      day: editingSlot.day as any,
      timeSlot: editingSlot.timeSlot,
      subject: editingSlot.subject,
      room: editingSlot.room || 'Salle M-01',
    };

    let updated: TimetableEntry[];
    if (editingSlot.id) {
      updated = timetable.map((t) => (t.id === editingSlot.id ? newSlot : t));
    } else {
      updated = [...timetable, newSlot];
    }

    Storage.saveTimetable(updated);
    onTimetableChange(updated);
    setEditingSlot(null);
  };

  const handleDeleteSlot = (id: string) => {
    const updated = timetable.filter((t) => t.id !== id);
    Storage.saveTimetable(updated);
    onTimetableChange(updated);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="text-emerald-600" size={22} />
            Emploi du Temps Hebdomadaire
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Organisation des volumes horaires de Physique, Chimie et Mathématiques par salle et par classe.
          </p>
        </div>

        <button
          onClick={() =>
            setEditingSlot({
              day: 'Lundi',
              timeSlot: '08h00 - 10h00',
              subject: 'Mathématiques',
              room: 'Salle M-01',
              classId: activeClassId || classes[0]?.id,
            })
          }
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-2"
        >
          <Plus size={16} /> Ajouter un Créneau
        </button>
      </div>

      {/* Grid Timetable */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto p-4">
        <div className="min-w-[700px] grid grid-cols-7 gap-3">
          {/* Header row */}
          <div className="p-2 font-bold text-xs text-slate-400 uppercase text-center border-b border-slate-200 dark:border-slate-800">
            Horaire
          </div>
          {days.map((d) => (
            <div
              key={d}
              className="p-2 font-bold text-xs text-slate-800 dark:text-slate-200 uppercase text-center border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 rounded-lg"
            >
              {d}
            </div>
          ))}

          {/* Time Slots rows */}
          {timeSlots.map((slot) => (
            <React.Fragment key={slot}>
              <div className="p-2 text-[11px] font-mono font-semibold text-slate-500 flex items-center justify-center bg-slate-50/50 dark:bg-slate-800/30 rounded-lg">
                {slot}
              </div>

              {days.map((day) => {
                const match = filtered.find((t) => t.day === day && t.timeSlot === slot);

                return (
                  <div
                    key={`${day}-${slot}`}
                    className={`p-2.5 rounded-xl border text-xs min-h-[70px] flex flex-col justify-between transition ${
                      match
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800/60 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'bg-slate-50/20 dark:bg-slate-900/40 border-dashed border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    {match ? (
                      <div>
                        <div className="font-bold text-emerald-800 dark:text-emerald-300">
                          {match.subject}
                        </div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
                          <MapPin size={10} /> {match.room}
                        </div>
                        <div className="flex justify-end gap-1 mt-2">
                          <button
                            onClick={() => handleDeleteSlot(match.id)}
                            className="p-1 text-slate-400 hover:text-red-600 rounded"
                            title="Supprimer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() =>
                          setEditingSlot({
                            day,
                            timeSlot: slot,
                            subject: 'Physique',
                            room: 'Salle M-01',
                            classId: activeClassId || classes[0]?.id,
                          })
                        }
                        className="w-full h-full flex items-center justify-center text-slate-300 hover:text-emerald-500 transition"
                      >
                        <Plus size={14} />
                      </button>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Edit Slot Modal */}
      {editingSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Ajouter un Cours à l'Emploi du Temps
            </h3>
            <form onSubmit={handleSaveSlot} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Matière *</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Physique, Chimie, Mathématiques"
                  value={editingSlot.subject || ''}
                  onChange={(e) => setEditingSlot({ ...editingSlot, subject: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Jour de la semaine</label>
                <select
                  value={editingSlot.day || 'Lundi'}
                  onChange={(e) => setEditingSlot({ ...editingSlot, day: e.target.value as any })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  {days.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Créneau Horaire</label>
                <select
                  value={editingSlot.timeSlot || timeSlots[0]}
                  onChange={(e) => setEditingSlot({ ...editingSlot, timeSlot: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                >
                  {timeSlots.map((ts) => (
                    <option key={ts} value={ts}>
                      {ts}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Salle de cours / Labo</label>
                <input
                  type="text"
                  placeholder="ex: Salle M-01, Labo Chimie"
                  value={editingSlot.room || ''}
                  onChange={(e) => setEditingSlot({ ...editingSlot, room: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingSlot(null)}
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
