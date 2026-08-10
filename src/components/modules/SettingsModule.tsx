import React, { useState } from 'react';
import { TeacherProfile } from '../../types';
import { Storage } from '../../utils/storage';
import {
  Save,
  RefreshCw,
  Building2,
  User,
  Phone,
  Mail,
  Award,
  Check,
  Download,
  Upload,
  HardDrive,
  ShieldCheck,
} from 'lucide-react';

interface SettingsModuleProps {
  profile: TeacherProfile;
  onProfileUpdate: (updated: TeacherProfile) => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({ profile, onProfileUpdate }) => {
  const [form, setForm] = useState<TeacherProfile>({ ...profile });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [importStatus, setImportStatus] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    Storage.saveProfile(form);
    onProfileUpdate(form);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleResetData = () => {
    if (confirm('Attention ! Voulez-vous réinitialiser toutes les données aux valeurs d\'origine (application vierge) ?')) {
      Storage.resetAllToDefault();
    }
  };

  // Export complete JSON backup
  const handleExportBackup = () => {
    const backupData = {
      profile: Storage.getProfile(),
      classes: Storage.getClasses(),
      students: Storage.getStudents(),
      attendance: Storage.getAttendance(),
      grades: Storage.getGrades(),
      competencies: Storage.getCompetencies(),
      logbook: Storage.getLogbook(),
      timetable: Storage.getTimetable(),
      supplies: Storage.getSupplies(),
      discipline: Storage.getDiscipline(),
      exams: Storage.getExams(),
      finance: Storage.getFinance(),
      curriculum: Storage.getCurriculum(),
      questions: Storage.getQuestions(),
      exportDate: new Date().toISOString(),
      appVersion: '2.0.0-MENA-GUINEE',
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `sauvegarde_ecole_elite_guinee_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import JSON backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);

        if (json.profile) Storage.saveProfile(json.profile);
        if (json.classes) Storage.saveClasses(json.classes);
        if (json.students) Storage.saveStudents(json.students);
        if (json.attendance) Storage.saveAttendance(json.attendance);
        if (json.grades) Storage.saveGrades(json.grades);
        if (json.competencies) Storage.saveCompetencies(json.competencies);
        if (json.timetable) Storage.saveTimetable(json.timetable);
        if (json.supplies) Storage.saveSupplies(json.supplies);
        if (json.discipline) Storage.saveDiscipline(json.discipline);
        if (json.exams) Storage.saveExams(json.exams);
        if (json.finance) Storage.saveFinance(json.finance);
        if (json.curriculum) Storage.saveCurriculum(json.curriculum);
        if (json.questions) Storage.saveQuestions(json.questions);

        setImportStatus('Restauration réussie ! Rechargement des données...');
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } catch (err) {
        alert('Fichier de sauvegarde invalide ou corrompu.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Title Header Bento Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-800 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 w-fit">
            <ShieldCheck size={14} /> Sauvegarde Automatique & Administration
          </span>
          <h2 className="text-2xl font-black mt-2">Paramètres Direction & Sauvegarde</h2>
          <p className="text-xs text-emerald-100 mt-1 max-w-xl">
            Vos modifications sont automatiquement enregistrées en temps réel dans votre navigateur. Vous pouvez également exporter une copie de sauvegarde locale (.json).
          </p>
        </div>
        {savedSuccess && (
          <div className="px-4 py-2 bg-white text-emerald-800 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg animate-bounce">
            <Check size={16} /> Enregistré avec succès !
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info Card */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <User size={16} className="text-emerald-600" /> Identité du Responsable & Établissement
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Nom complet du responsable (Directeur / DDG / Censeur) *
              </label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Titre / Fonction (ex: Censeur Général, Directeur, DDG)
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Établissement / Complexe Scolaire
              </label>
              <input
                type="text"
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Année Scolaire
              </label>
              <input
                type="text"
                value={form.academicYear}
                onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:border-emerald-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Ministère de Tutelle
              </label>
              <input
                type="text"
                value={form.ministry}
                onChange={(e) => setForm({ ...form, ministry: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:border-emerald-500"
              />
            </div>
          </div>

          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 pt-4 pb-3 border-b border-slate-200 dark:border-slate-800">
            <Phone size={16} className="text-emerald-600" /> Contacts & Localisation
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Téléphone (WhatsApp)
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Adresse Électronique (Email)
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Ville / Commune
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Pays
              </label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition flex items-center gap-2 text-sm"
            >
              <Save size={16} /> Enregistrer le Profil
            </button>
          </div>
        </form>

        {/* Sidebar Backup & Danger Zone */}
        <div className="space-y-6">
          {/* Backup & Export/Import Bento */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <HardDrive size={16} className="text-emerald-600" /> Sauvegarde Automatique & Fichiers
            </h3>

            <p className="text-xs text-slate-600 dark:text-slate-400">
              Toutes vos données (Classes Primaire/Collège/Lycée, Élèves, Notes, Présences, Finances) sont automatiquement enregistrées en temps réel dans votre stockage local.
            </p>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="w-full px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 shadow"
              >
                <Download size={15} /> Télécharger une Sauvegarde JSON
              </button>

              <label className="w-full px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer border border-slate-200 dark:border-slate-700">
                <Upload size={15} className="text-emerald-600" /> Restaurer un Fichier de Sauvegarde
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
              </label>

              {importStatus && (
                <div className="p-2.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 rounded-xl text-xs font-bold text-center">
                  {importStatus}
                </div>
              )}
            </div>
          </div>

          {/* Danger Zone */}
          <div className="p-6 rounded-2xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 space-y-3">
            <h3 className="text-sm font-bold text-red-700 dark:text-red-400">
              Zone de Réinitialisation
            </h3>
            <p className="text-xs text-red-600/80 dark:text-red-300/80">
              Efface toutes les données locales de votre navigateur pour remettre l'application à zéro.
            </p>
            <button
              type="button"
              onClick={handleResetData}
              className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-xs transition flex items-center justify-center gap-2 shadow"
            >
              <RefreshCw size={14} /> Remettre l'Application à Zéro
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

