import React, { useState } from 'react';
import { Student, AttendanceRecord, AttendanceStatus, SchoolClass } from '../../types';
import { Storage } from '../../utils/storage';
import { CalendarCheck, Check, Clock, XCircle, AlertCircle, Save } from 'lucide-react';

interface AttendanceModuleProps {
  students: Student[];
  classes: SchoolClass[];
  attendance: AttendanceRecord[];
  activeClassId: string;
  onAttendanceChange: (updated: AttendanceRecord[]) => void;
}

export const AttendanceModule: React.FC<AttendanceModuleProps> = ({
  students,
  classes,
  attendance,
  activeClassId,
  onAttendanceChange,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [justifications, setJustifications] = useState<{ [studentId: string]: string }>({});

  const classStudents = activeClassId
    ? students.filter((s) => s.classId === activeClassId)
    : students;

  // Helper to get status for student on date
  const getRecord = (studentId: string): AttendanceRecord | undefined => {
    return attendance.find(
      (a) => a.studentId === studentId && a.date === selectedDate
    );
  };

  const handleSetStatus = (studentId: string, status: AttendanceStatus) => {
    const existing = getRecord(studentId);
    let updated: AttendanceRecord[];

    if (existing) {
      updated = attendance.map((a) =>
        a.id === existing.id ? { ...a, status, justification: justifications[studentId] || a.justification } : a
      );
    } else {
      const newRec: AttendanceRecord = {
        id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        classId: students.find((s) => s.id === studentId)?.classId || activeClassId,
        studentId,
        date: selectedDate,
        status,
        justification: justifications[studentId] || '',
      };
      updated = [...attendance, newRec];
    }

    Storage.saveAttendance(updated);
    onAttendanceChange(updated);
  };

  const handleMarkAllPresent = () => {
    let updated = [...attendance];
    classStudents.forEach((std) => {
      const existing = updated.find((a) => a.studentId === std.id && a.date === selectedDate);
      if (existing) {
        updated = updated.map((a) => (a.id === existing.id ? { ...a, status: 'Present' } : a));
      } else {
        updated.push({
          id: `att-${Date.now()}-${std.id}`,
          classId: std.classId,
          studentId: std.id,
          date: selectedDate,
          status: 'Present',
        });
      }
    });

    Storage.saveAttendance(updated);
    onAttendanceChange(updated);
  };

  return (
    <div className="space-y-6">
      {/* Title Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarCheck className="text-emerald-600" size={22} />
            Cahier d'Appel Numérique (Registre de Présence)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Émargement quotidien de l'assiduité par cours, saisie des motifs d'absence et calcul d'assiduité.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
          />
          <button
            onClick={handleMarkAllPresent}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Check size={16} /> Tous Présents
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Élève</th>
                <th className="px-4 py-3">Genre</th>
                <th className="px-4 py-3">Statut d'Appel ({selectedDate})</th>
                <th className="px-4 py-3">Motif / Justification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {classStudents.map((std) => {
                const rec = getRecord(std.id);
                const status = rec?.status || 'Present';

                return (
                  <tr key={std.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {std.lastName} {std.firstName}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-slate-500">{std.gender}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleSetStatus(std.id, 'Present')}
                          className={`px-3 py-1 rounded-lg font-bold text-[11px] transition flex items-center gap-1 ${
                            status === 'Present'
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-emerald-100'
                          }`}
                        >
                          <Check size={13} /> Présent
                        </button>

                        <button
                          onClick={() => handleSetStatus(std.id, 'Absent')}
                          className={`px-3 py-1 rounded-lg font-bold text-[11px] transition flex items-center gap-1 ${
                            status === 'Absent'
                              ? 'bg-red-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-red-100'
                          }`}
                        >
                          <XCircle size={13} /> Absent
                        </button>

                        <button
                          onClick={() => handleSetStatus(std.id, 'Late')}
                          className={`px-3 py-1 rounded-lg font-bold text-[11px] transition flex items-center gap-1 ${
                            status === 'Late'
                              ? 'bg-amber-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-amber-100'
                          }`}
                        >
                          <Clock size={13} /> Retard
                        </button>

                        <button
                          onClick={() => handleSetStatus(std.id, 'Excused')}
                          className={`px-3 py-1 rounded-lg font-bold text-[11px] transition flex items-center gap-1 ${
                            status === 'Excused'
                              ? 'bg-blue-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-blue-100'
                          }`}
                        >
                          <AlertCircle size={13} /> Excusé
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        placeholder="Préciser la raison..."
                        value={
                          justifications[std.id] !== undefined
                            ? justifications[std.id]
                            : rec?.justification || ''
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          setJustifications({ ...justifications, [std.id]: val });
                          if (rec) handleSetStatus(std.id, status);
                        }}
                        className="w-full px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
