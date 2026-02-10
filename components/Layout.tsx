
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  LayoutDashboard, Settings, Activity, ShieldAlert, LogOut, 
  Menu, X, Sun, Moon, Globe, Thermometer, User as UserIcon, LifeBuoy, Check, Home,
  Cloud, CloudOff, TrendingUp, Users, ShoppingBag, Store, MessageSquare, Sprout
} from 'lucide-react';
import { Language, UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onGoHome: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onGoHome }) => {
  const { user, logout, t, theme, toggleTheme, language, setLanguage, isConnected } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  let navItems = [];

  if (user?.role === UserRole.BUYER) {
      navItems = [
          { id: 'marketplace', label: 'marketplace', icon: ShoppingBag },
          { id: 'messages', label: 'messages', icon: MessageSquare },
          { id: 'profile', label: 'profile', icon: UserIcon },
          { id: 'support', label: 'support', icon: LifeBuoy },
      ];
  } else {
      // Farmer & Admin
      navItems = [
        { id: 'dashboard', label: 'dashboard', icon: LayoutDashboard },
        { id: 'controls', label: 'controls', icon: Activity },
        { id: 'myshop', label: 'myShop', icon: Store },
        { id: 'messages', label: 'messages', icon: MessageSquare },
        { id: 'predictions', label: 'predictions', icon: TrendingUp },
        { id: 'alerts', label: 'alerts', icon: ShieldAlert },
        { id: 'analytics', label: 'analytics', icon: Thermometer },
        { id: 'community', label: 'community', icon: Users },
        { id: 'support', label: 'support', icon: LifeBuoy },
        { id: 'profile', label: 'profile', icon: UserIcon },
      ];
      if (user?.role === 'admin') {
        navItems.push({ id: 'admin', label: 'adminPanel', icon: Settings });
      }
  }

  const handleLanguageSelect = (lang: Language) => {
    setLanguage(lang);
    setIsLangMenuOpen(false);
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-dark-950 transition-colors duration-300 mesh-bg font-sans">
      
      {/* Sidebar for Desktop - Floating Glass Design */}
      <aside className="hidden md:flex flex-col w-72 h-[calc(100vh-32px)] m-4 rounded-3xl glass-panel shadow-2xl z-20 overflow-hidden border border-white/40 dark:border-white/5">
        <div className="p-6 flex items-center gap-3 cursor-pointer border-b border-gray-200/50 dark:border-gray-700/50" onClick={onGoHome}>
          <div className="w-10 h-10 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 transform hover:scale-105 transition-transform duration-300">
            <Sprout className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-300">
              SmartGrow
            </h1>
            <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 tracking-wider uppercase">Farming OS</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-6 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`group w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 relative overflow-hidden ${
                activeTab === item.id
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30 translate-x-1'
                  : 'text-gray-600 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-white/5 hover:translate-x-1'
              }`}
            >
              <item.icon size={20} className={`transition-transform duration-300 ${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'}`} />
              <span className="font-medium tracking-wide">{t(item.label as any)}</span>
              {activeTab === item.id && (
                <div className="absolute right-0 w-1 h-full bg-white/20 blur-sm"></div>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 mt-auto border-t border-gray-200/50 dark:border-gray-700/50 bg-gray-50/50 dark:bg-black/20 backdrop-blur-sm">
           <button
            onClick={onGoHome}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-white/50 dark:hover:bg-white/5 rounded-xl transition-all mb-2"
          >
            <Home size={18} />
            <span className="font-medium text-sm">Website</span>
          </button>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all group"
          >
            <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium text-sm">{t('logout')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative h-screen">
        {/* Header - Floating Glass */}
        <header className="h-20 mx-4 mt-4 md:ml-0 rounded-2xl glass-panel flex items-center justify-between px-6 z-30 shadow-sm border border-white/40 dark:border-white/5">
          <div className="flex items-center gap-4">
            <button
              className="md:hidden p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white capitalize tracking-tight">
                {t(activeTab as any)}
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 hidden md:block">
                    {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
             {/* Cloud Status */}
             <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-sm ${
                 isConnected 
                 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' 
                 : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
             }`}>
                {isConnected ? <Cloud size={14} /> : <CloudOff size={14} />}
                <span className="hidden sm:inline">{isConnected ? 'Online' : 'Offline'}</span>
             </div>

            <div className="hidden md:flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-700">
              <div className="text-right hidden lg:block">
                  <p className="text-sm font-bold text-gray-800 dark:text-white leading-none">{user?.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 capitalize">{user?.role}</p>
              </div>
              <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-br from-emerald-400 to-blue-500 shadow-md">
                  {user?.photoURL ? (
                      <img src={user.photoURL} alt="User" className="w-full h-full rounded-full object-cover border-2 border-white dark:border-slate-900" />
                  ) : (
                      <div className="w-full h-full bg-white dark:bg-slate-800 rounded-full flex items-center justify-center">
                          <UserIcon size={20} className="text-gray-400" />
                      </div>
                  )}
              </div>
            </div>

            <div className="flex items-center gap-2 bg-gray-100/50 dark:bg-slate-800/50 p-1.5 rounded-xl border border-white/50 dark:border-white/5">
                <button onClick={toggleTheme} className="p-2 text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all shadow-sm">
                {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                </button>

                <div className="relative">
                <button 
                    onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                    className={`p-2 rounded-lg transition-all shadow-sm ${
                    isLangMenuOpen 
                        ? 'bg-white text-emerald-600 dark:bg-slate-700 dark:text-white' 
                        : 'text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-slate-700'
                    }`}
                >
                    <Globe size={18} />
                </button>
                
                {isLangMenuOpen && (
                    <>
                    <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setIsLangMenuOpen(false)} 
                    />
                    <div className="absolute right-0 mt-4 w-40 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl shadow-xl z-50 py-2 animate-in fade-in zoom-in-95 duration-200">
                        {Object.values(Language).map((lang) => (
                        <button
                            key={lang}
                            onClick={() => handleLanguageSelect(lang)}
                            className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${
                            language === lang 
                                ? 'text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-900/10' 
                                : 'text-gray-600 dark:text-gray-300'
                            }`}
                        >
                            <span className="uppercase tracking-wider">{lang}</span>
                            {language === lang && <Check size={16} />}
                        </button>
                        ))}
                    </div>
                    </>
                )}
                </div>
            </div>
          </div>
        </header>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-[60]" onClick={() => setIsMobileMenuOpen(false)}>
            <div className="absolute inset-0 bg-dark-900/60 backdrop-blur-sm" />
            <div className="absolute left-0 top-0 h-full w-72 bg-white dark:bg-slate-900 p-6 shadow-2xl flex flex-col animate-in slide-in-from-left duration-300" onClick={e => e.stopPropagation()}>
               <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-lg flex items-center justify-center">
                        <Sprout className="text-white" size={18} />
                    </div>
                    <span className="text-xl font-bold dark:text-white">SmartGrow</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-gray-100 dark:bg-slate-800 rounded-full"><X size={20} /></button>
               </div>
               <nav className="space-y-2 flex-1 overflow-y-auto">
                {navItems.map((item) => (
                    <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all ${
                        activeTab === item.id
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30'
                        : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'
                    }`}
                    >
                    <item.icon size={20} />
                    {t(item.label as any)}
                    </button>
                ))}
                
                <div className="my-4 border-t border-gray-100 dark:border-slate-700"></div>

                <button onClick={onGoHome} className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 dark:text-gray-400 hover:bg-gray-50 rounded-xl">
                    <Home size={20} /> Website
                </button>
                <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 text-rose-500 hover:bg-rose-50 rounded-xl">
                    <LogOut size={20} /> {t('logout')}
                </button>
               </nav>
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-24 md:pb-6 relative custom-scrollbar">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
