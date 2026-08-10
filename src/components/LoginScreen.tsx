import React, { useState } from 'react';
import { TeacherProfile } from '../types';
import { Storage } from '../utils/storage';
import { Lock, Mail, User, Eye, EyeOff, ShieldCheck, LogIn, UserPlus, CheckCircle2 } from 'lucide-react';

interface LoginScreenProps {
  profile: TeacherProfile;
  onLoginSuccess: (updatedProfile?: TeacherProfile) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ profile, onLoginSuccess }) => {
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(!profile.email && !profile.password && !profile.fullName);
  const [emailOrPhone, setEmailOrPhone] = useState<string>(profile.email || '');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [rememberMe, setRememberMe] = useState<boolean>(true);

  // Registration fields if first time setup
  const [fullName, setFullName] = useState<string>(profile.fullName || '');
  const [institution, setInstitution] = useState<string>(profile.institution || '');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // If no password or PIN configured on profile yet, allow direct first login
    if (!profile.password && !profile.pinCode) {
      // First time simple login or setup
      if (!emailOrPhone.trim()) {
        setError("Veuillez saisir votre identifiant ou adresse e-mail.");
        return;
      }
      
      const updatedProfile: TeacherProfile = {
        ...profile,
        email: emailOrPhone.trim(),
        fullName: fullName.trim() || profile.fullName || 'Direction / Censeur',
        password: password.trim() || undefined,
      };

      Storage.saveProfile(updatedProfile);
      onLoginSuccess(updatedProfile);
      return;
    }

    // Verify existing credentials
    const isEmailMatch = emailOrPhone.trim().toLowerCase() === (profile.email || '').toLowerCase();
    const isPhoneMatch = emailOrPhone.trim() === profile.phone;
    const isUserMatch = isEmailMatch || isPhoneMatch || emailOrPhone.trim() === 'admin' || emailOrPhone.trim() === profile.fullName;
    
    const isPasswordMatch = password === profile.password;
    const isPinMatch = password === profile.pinCode;

    // Direct master access if empty password and matching email or PIN
    if ((isUserMatch && (isPasswordMatch || isPinMatch)) || (!profile.password && isPinMatch)) {
      onLoginSuccess();
    } else if (!profile.password && !profile.pinCode) {
      onLoginSuccess();
    } else {
      setError("Identifiant ou mot de passe / code PIN incorrect. Veuillez vérifier vos identifiants.");
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError("Le nom complet est obligatoire.");
      return;
    }
    if (!emailOrPhone.trim()) {
      setError("L'adresse e-mail ou numéro est obligatoire.");
      return;
    }
    if (!password.trim()) {
      setError("Veuillez définir un mot de passe.");
      return;
    }

    const updatedProfile: TeacherProfile = {
      ...profile,
      fullName: fullName.trim(),
      email: emailOrPhone.trim(),
      institution: institution.trim() || 'Établissement Scolaire',
      password: password.trim(),
    };

    Storage.saveProfile(updatedProfile);
    onLoginSuccess(updatedProfile);
  };

  const handleQuickDemoAccess = () => {
    onLoginSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-auto">
        
        {/* Guinean Tricolor Top Accent */}
        <div className="flex h-2 w-full">
          <div className="h-full w-1/3 bg-red-600"></div>
          <div className="h-full w-1/3 bg-amber-400"></div>
          <div className="h-full w-1/3 bg-emerald-600"></div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Header Brand */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-emerald-600 text-white font-black text-2xl rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-emerald-600/30">
              G
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold rounded-full border border-emerald-200/60 dark:border-emerald-800/60">
              <ShieldCheck size={14} /> MENA-ETFP • RÉPUBLIQUE DE GUINÉE
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {isRegisterMode ? "Création Compte Direction / Censeur" : "Espace Authentification Direction"}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Accès réservé au Directeur Général, DDG, Censeur & Administrateurs
            </p>
          </div>

          {/* Error Message Display */}
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 text-red-600 dark:text-red-400 text-xs font-semibold rounded-xl flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 shrink-0"></div>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          {!isRegisterMode ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Identifiant / E-mail / Téléphone
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="ex: enseignant@edu.gov.gn ou 620..."
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Mot de passe / Code PIN
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:border-emerald-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Se souvenir de moi</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition flex items-center justify-center gap-2"
              >
                <LogIn size={16} /> Se Connecter
              </button>

              <div className="pt-2 text-center space-y-2">
                <button
                  type="button"
                  onClick={handleQuickDemoAccess}
                  className="w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 size={14} className="text-emerald-600" /> Accès Direct (Direction / DDG / Censeur)
                </button>

                <p className="text-[11px] text-slate-400">
                  Pas encore configuré ?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setIsRegisterMode(true);
                    }}
                    className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                  >
                    Créer vos identifiants
                  </button>
                </p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Nom Complet du Responsable (DDG / Censeur / Directeur)
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="ex: M. le Censeur / M. le DDG"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Établissement Scolaire
                </label>
                <input
                  type="text"
                  placeholder="ex: Lycée Donka, Conakry"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Adresse E-mail ou Identifiant
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="enseignant@edu.gov.gn"
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Créer un Mot de passe
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:border-emerald-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition flex items-center justify-center gap-2 mt-2"
              >
                <UserPlus size={16} /> Enregistrer & Accéder
              </button>

              <p className="text-[11px] text-center text-slate-400 pt-1">
                Déjà un compte ?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setIsRegisterMode(false);
                  }}
                  className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                >
                  Se connecter
                </button>
              </p>
            </form>
          )}

        </div>

        {/* Footer info */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 text-center text-[10px] text-slate-400">
          Système Éducatif Élite Guinée • Sécurisé & Autonome
        </div>

      </div>
    </div>
  );
};
