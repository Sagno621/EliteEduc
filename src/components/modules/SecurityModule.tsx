import React, { useState } from 'react';
import { TeacherProfile } from '../../types';
import { Storage } from '../../utils/storage';
import { Key, Lock, Unlock, ShieldCheck, Check } from 'lucide-react';

interface SecurityModuleProps {
  profile: TeacherProfile;
  onProfileUpdate: (updated: TeacherProfile) => void;
  onLockApp: () => void;
}

export const SecurityModule: React.FC<SecurityModuleProps> = ({
  profile,
  onProfileUpdate,
  onLockApp,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSetPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length < 4) {
      setErrorMsg('Le code PIN doit comporter au moins 4 chiffres ou caractères.');
      return;
    }
    if (pinInput !== confirmPin) {
      setErrorMsg('Les codes PIN ne correspondent pas.');
      return;
    }

    const updated: TeacherProfile = {
      ...profile,
      pinCode: pinInput,
    };

    Storage.saveProfile(updated);
    onProfileUpdate(updated);
    setErrorMsg('');
    setSuccessMsg(true);
    setPinInput('');
    setConfirmPin('');
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  const handleRemovePin = () => {
    const updated: TeacherProfile = {
      ...profile,
      pinCode: '',
    };
    Storage.saveProfile(updated);
    onProfileUpdate(updated);
    alert('Le mot de passe de protection a été désactivé.');
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Key className="text-emerald-600" size={22} />
            Sécurité et Mot de Passe d'Accès
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Sécurisez l'accès à vos registres de notes, épreuves d'examens et données d'élèves par code PIN personnel.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Configure PIN Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Lock size={16} className="text-emerald-600" />
            {profile.pinCode ? 'Modifier le Code PIN de Sécurité' : 'Définir un Code PIN de Protection'}
          </h3>

          {successMsg && (
            <div className="p-3 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2">
              <Check size={16} /> Code PIN de sécurité enregistré !
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 rounded-xl text-xs font-bold">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSetPin} className="space-y-3 text-xs">
            <div>
              <label className="block font-medium mb-1">Nouveau Code PIN (ex: 1234)</label>
              <input
                type="password"
                required
                maxLength={8}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-center text-lg tracking-widest"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Confirmer le Code PIN</label>
              <input
                type="password"
                required
                maxLength={8}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-center text-lg tracking-widest"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              {profile.pinCode && (
                <button
                  type="button"
                  onClick={handleRemovePin}
                  className="px-3 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl font-semibold"
                >
                  Désactiver
                </button>
              )}
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow"
              >
                Enregistrer le PIN
              </button>
            </div>
          </form>
        </div>

        {/* Lock Screen Test Card */}
        <div className="p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
              <ShieldCheck size={18} /> Statut de Sécurité Actuel
            </div>
            <h3 className="text-xl font-extrabold mt-2">
              {profile.pinCode ? 'Protection PIN Activée' : 'Protection PIN Désactivée'}
            </h3>
            <p className="text-xs text-slate-400 mt-2">
              {profile.pinCode
                ? 'L\'application est sécurisée par votre code secret. Vous pouvez verrouiller l\'écran à tout moment.'
                : 'Définissez un code PIN pour empêcher toute consultation non autorisée de vos bulletins et registres.'}
            </p>
          </div>

          <div>
            <button
              onClick={onLockApp}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition"
            >
              <Lock size={16} /> Verrouiller l'Application Maintenant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
