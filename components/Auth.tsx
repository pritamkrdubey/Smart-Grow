
import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Sprout, Mail, Lock, ArrowRight, Smartphone, ArrowLeft, Sun, Moon, Globe, Check, MessageSquare, User, KeyRound, Save, ShoppingBag, Tractor } from 'lucide-react';
import { Language, UserRole } from '../types';
import { auth } from '../services/firebase';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';

interface AuthProps {
  onBack: () => void;
}

declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}

const Auth: React.FC<AuthProps> = ({ onBack }) => {
  const { login, signup, resetPassword, updateProfile, theme, toggleTheme, language, setLanguage, t, addToast } = useApp();
  const [view, setView] = useState<'login' | 'signup' | 'reset' | 'finish-profile'>('login');
  const [authMethod, setAuthMethod] = useState<'password' | 'otp'>('password');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.FARMER);
  const [confirmationResult, setConfirmationResult] = useState<firebase.auth.ConfirmationResult | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    setLoginError('');
    setOtpError('');
  }, [view, authMethod]);

  useEffect(() => {
    return () => {
      if (window.recaptchaVerifier) {
        try { window.recaptchaVerifier.clear(); } catch(e) {}
        window.recaptchaVerifier = null;
      }
    };
  }, []);

  const handlePasswordAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (view === 'signup' && !name.trim()) {
        addToast(t('fullName') + ' is required', 'error');
        return;
    }
    setLoading(true);
    if (view === 'login') {
      const result = await login(email, password);
      if (!result.success && result.error) setLoginError(result.error);
    } else {
      await signup(email, password, name || (role === UserRole.FARMER ? 'New Farmer' : 'New User'), role);
    }
    setLoading(false);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!email) { addToast("Please enter your email", 'error'); return; }
      setLoading(true);
      const success = await resetPassword(email);
      setLoading(false);
      if (success) setView('login');
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if(e) e.preventDefault();
    if (!phone) { addToast("Please enter a phone number", "error"); return; }
    setLoading(true);
    setOtpError('');
    try {
        if (!window.recaptchaVerifier) {
             window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', { 'size': 'invisible' });
        }
        const cleanPhone = phone.trim();
        const formattedPhone = cleanPhone.startsWith('+') ? cleanPhone : `+91${cleanPhone}`; 
        const confirmation = await auth.signInWithPhoneNumber(formattedPhone, window.recaptchaVerifier);
        setConfirmationResult(confirmation);
        setOtpSent(true);
        addToast(t('otpSent' as any), 'success');
    } catch (error: any) {
        setOtpError(error.message || 'Failed to send OTP');
        addToast('Failed to send OTP', 'error');
    } finally {
        setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || !confirmationResult) return;
    setLoading(true);
    try {
        const result = await confirmationResult.confirm(otp);
        if (result.user && !result.user.displayName) setView('finish-profile');
    } catch (error) {
        setOtpError(t('invalidOtp' as any));
    } finally {
        setLoading(false);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!name.trim()) return;
      setLoading(true);
      await updateProfile({ name });
      setLoading(false);
  };

  const handleLanguageSelect = (lang: Language) => {
    setLanguage(lang);
    setIsLangMenuOpen(false);
  };

  const toggleAuthMode = () => {
    setAuthMethod(prev => prev === 'password' ? 'otp' : 'password');
    setOtpSent(false);
    setOtp('');
    setView('login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-dark-950 p-4 relative overflow-hidden font-sans">
      <div id="recaptcha-container"></div>
      
      {/* Background Effects */}
      <div className="absolute inset-0 mesh-bg opacity-70 dark:opacity-30"></div>
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-emerald-400/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-400/20 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Nav Controls */}
      <div className="absolute top-6 left-6 z-20">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 font-bold transition-colors bg-white/50 dark:bg-black/20 p-2 rounded-xl backdrop-blur-sm">
            <ArrowLeft size={20} />
            {t('home' as any)}
        </button>
      </div>

      <div className="absolute top-6 right-6 z-20 flex items-center gap-3">
        <button onClick={toggleTheme} className="p-3 text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-black/20 rounded-xl backdrop-blur-sm transition-all">
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        <div className="relative">
          <button onClick={() => setIsLangMenuOpen(!isLangMenuOpen)} className="p-3 text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-black/20 rounded-xl backdrop-blur-sm transition-all">
            <Globe size={20} />
          </button>
          {isLangMenuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setIsLangMenuOpen(false)} />
              <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl shadow-xl z-40 py-2 animate-in fade-in zoom-in-95">
                {Object.values(Language).map((lang) => (
                  <button key={lang} onClick={() => handleLanguageSelect(lang)} className="w-full text-left px-4 py-2 text-sm flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-slate-600 dark:text-slate-300 font-medium">
                    <span className="uppercase">{lang}</span>
                    {language === lang && <Check size={16} className="text-emerald-500" />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-[420px] bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-[32px] shadow-2xl border border-white/50 dark:border-white/10 overflow-hidden card-3d">
        <div className="h-2 bg-gradient-to-r from-emerald-500 to-teal-500 w-full"></div>
        <div className="p-8">
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/30">
                    <Sprout className="text-white" size={32} />
                </div>
                <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">SmartGrow</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">{t('tagline' as any)}</p>
            </div>

            {view === 'reset' ? (
                <form onSubmit={handleResetPassword} className="space-y-5 animate-in fade-in slide-in-from-right-8 duration-300">
                    <div className="text-center">
                        <h3 className="text-lg font-bold dark:text-white">{t('resetPassword' as any)}</h3>
                        <p className="text-xs text-slate-500">{t('enterEmailForReset' as any)}</p>
                    </div>
                    <div className="relative group">
                        <Mail className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" size={20} />
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" placeholder="Email Address" />
                    </div>
                    <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-emerald-500/30 transition-all hover:scale-[1.02] flex items-center justify-center gap-2">
                        {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <>{t('sendResetLink' as any)} <ArrowRight size={18}/></>}
                    </button>
                    <button type="button" onClick={() => setView('login')} className="w-full text-center text-sm font-bold text-slate-500 hover:text-emerald-600 transition-colors">{t('backToLogin' as any)}</button>
                </form>
            ) : view === 'finish-profile' ? (
                <form onSubmit={handleCompleteProfile} className="space-y-5 animate-in fade-in slide-in-from-right-8 duration-300">
                    <div className="text-center">
                        <h3 className="text-lg font-bold dark:text-white">{t('finishSetup' as any)}</h3>
                        <p className="text-xs text-slate-500">{t('enterName' as any)}</p>
                    </div>
                    <div className="relative group">
                        <User className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-emerald-500" size={20} />
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Your Full Name" />
                    </div>
                    <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all">{t('completeProfile' as any)}</button>
                </form>
            ) : (
                <div className="space-y-6">
                    {/* Toggle Login/Signup */}
                    {authMethod === 'password' && (
                        <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                            <button onClick={() => setView('login')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${view === 'login' ? 'bg-white dark:bg-slate-700 text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>{t('login' as any)}</button>
                            <button onClick={() => setView('signup')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${view === 'signup' ? 'bg-white dark:bg-slate-700 text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>{t('signUp' as any)}</button>
                        </div>
                    )}

                    {view === 'signup' && authMethod === 'password' && (
                        <div className="grid grid-cols-2 gap-4">
                            <div onClick={() => setRole(UserRole.FARMER)} className={`cursor-pointer p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${role === UserRole.FARMER ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700' : 'border-gray-100 dark:border-slate-700 hover:border-emerald-200'}`}>
                                <Tractor size={24} /> <span className="text-xs font-bold">{t('iAmFarmer' as any)}</span>
                            </div>
                            <div onClick={() => setRole(UserRole.BUYER)} className={`cursor-pointer p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${role === UserRole.BUYER ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700' : 'border-gray-100 dark:border-slate-700 hover:border-blue-200'}`}>
                                <ShoppingBag size={24} /> <span className="text-xs font-bold">{t('iAmBuyer' as any)}</span>
                            </div>
                        </div>
                    )}

                    {authMethod === 'password' ? (
                        <form onSubmit={handlePasswordAuth} className="space-y-4">
                            {view === 'signup' && (
                                <div className="relative group">
                                    <User className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-emerald-500" size={20} />
                                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder={t('fullName' as any)} className="w-full bg-slate-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 outline-none" />
                                </div>
                            )}
                            <div className="relative group">
                                <Mail className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-emerald-500" size={20} />
                                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Email" className="w-full bg-slate-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 outline-none" />
                            </div>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-emerald-500" size={20} />
                                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Password" className="w-full bg-slate-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 outline-none" />
                            </div>
                            
                            {view === 'login' && (
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-rose-500 font-bold">{loginError}</span>
                                    <button type="button" onClick={() => setView('reset')} className="text-xs font-bold text-emerald-600 hover:text-emerald-700">{t('forgotPassword' as any)}</button>
                                </div>
                            )}

                            <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-emerald-500/30 transition-all hover:scale-[1.02] flex items-center justify-center gap-2">
                                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <>{view === 'login' ? t('login' as any) : t('createAccount' as any)} <ArrowRight size={18}/></>}
                            </button>
                        </form>
                    ) : (
                        <div className="space-y-4">
                            <div className="relative group">
                                <Smartphone className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-emerald-500" size={20} />
                                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={otpSent} placeholder="+91 99999 99999" className="w-full bg-slate-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 outline-none" />
                            </div>
                            
                            {otpSent && (
                                <div className="animate-in fade-in slide-in-from-top-2 space-y-2">
                                    <div className="relative group">
                                        <MessageSquare className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-emerald-500" size={20} />
                                        <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="123456" className="w-full bg-slate-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 outline-none tracking-widest font-mono text-lg" />
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs text-rose-500">{otpError}</span>
                                        <button onClick={() => { setOtpSent(false); setOtp(''); }} className="text-xs text-emerald-600 font-bold hover:underline">{t('resendOtp' as any)}</button>
                                    </div>
                                </div>
                            )}

                            {!otpSent ? (
                                <button type="button" onClick={handleSendOtp} disabled={!phone || loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all">{loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"/> : t('sendOtp' as any)}</button>
                            ) : (
                                <button onClick={handleVerifyOtp} disabled={loading || otp.length < 6} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all">{loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"/> : t('verify' as any)}</button>
                            )}
                        </div>
                    )}

                    <div className="pt-4 border-t border-gray-100 dark:border-slate-700/50">
                        <button onClick={toggleAuthMode} className="w-full flex items-center justify-center gap-2 py-3 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                            {authMethod === 'password' ? <><Smartphone size={18} /> {t('loginWithOtp' as any)}</> : <><Lock size={18} /> {t('loginWithPass' as any)}</>}
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
