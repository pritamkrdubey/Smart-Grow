
import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import LandingPage from './components/LandingPage';
import Auth from './components/Auth';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Controls from './components/Controls';
import AdminPanel from './components/AdminPanel';
import Support from './components/Support';
import GreenhouseMap from './components/GreenhouseMap';
import Profile from './components/Profile';
import Analytics from './components/Analytics';
import Predictions from './components/Predictions';
import Alerts from './components/Alerts';
import Community from './components/Community';
import BuyerDashboard from './components/BuyerDashboard';
import MyShop from './components/MyShop';
import Chat from './components/Chat';
import { AlertTriangle, CheckCircle, X, Info } from 'lucide-react';
import { UserRole } from './types';

const AppContent = () => {
  const { user, toasts, removeToast, currentChatUserId } = useApp();
  const [showLanding, setShowLanding] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    // Restore state from local storage on mount
    const savedTab = localStorage.getItem('agri_activeTab');
    const savedLanding = localStorage.getItem('agri_showLanding');
    
    if (savedTab) setActiveTab(savedTab);
    if (savedLanding !== null) setShowLanding(JSON.parse(savedLanding));
  }, []);

  useEffect(() => {
    // If a chat is opened via context, switch tab to messages
    if (currentChatUserId) {
        setActiveTab('messages');
    }
  }, [currentChatUserId]);

  useEffect(() => {
    // Set default tab based on role if logged in
    if (user && user.role === UserRole.BUYER && activeTab === 'dashboard') {
        setActiveTab('marketplace');
    }
  }, [user]);

  useEffect(() => {
    // Persist state
    localStorage.setItem('agri_activeTab', activeTab);
    localStorage.setItem('agri_showLanding', JSON.stringify(showLanding));
  }, [activeTab, showLanding]);

  const renderContent = () => {
    // Buyer Views
    if (user?.role === UserRole.BUYER) {
        switch(activeTab) {
            case 'marketplace': return <BuyerDashboard />;
            case 'messages': return <Chat />;
            case 'profile': return <Profile />;
            case 'support': return <Support />;
            default: return <BuyerDashboard />;
        }
    }

    // Farmer & Admin Views
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'controls': return <Controls />;
      case 'myshop': return <MyShop />;
      case 'messages': return <Chat />;
      case 'predictions': return <Predictions />;
      case 'admin': return <AdminPanel />;
      case 'analytics': return <Analytics />;
      case 'community': return <Community />;
      case 'support': return <Support />;
      case 'profile': return <Profile />;
      case 'alerts': return <Alerts />;
      default: return <Dashboard />;
    }
  };

  return (
    <>
       {/* GLOBAL TOAST CONTAINER */}
       <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg animate-in slide-in-from-right-full duration-300 border ${
               toast.type === 'error' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/90 dark:text-red-100 dark:border-red-800' :
               toast.type === 'success' ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/90 dark:text-green-100 dark:border-green-800' :
               'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-700'
            }`}
          >
             {toast.type === 'error' ? <AlertTriangle size={18} /> : 
              toast.type === 'success' ? <CheckCircle size={18} /> : 
              <Info size={18} />}
             
             <span className="text-sm font-medium">{toast.message}</span>
             
             <button onClick={() => removeToast(toast.id)} className="ml-2 opacity-50 hover:opacity-100">
               <X size={14} />
             </button>
          </div>
        ))}
      </div>

      {showLanding ? (
        <LandingPage onGetStarted={() => setShowLanding(false)} />
      ) : !user ? (
        <Auth onBack={() => setShowLanding(true)} />
      ) : (
        <Layout 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          onGoHome={() => setShowLanding(true)}
        >
          <div className="max-w-7xl mx-auto">
            {/* Show Map only for Farmers on Dashboard */}
            {activeTab === 'dashboard' && user.role !== UserRole.BUYER && (
              <div className="mb-6">
                  <GreenhouseMap />
              </div>
            )}
            {renderContent()}
          </div>
        </Layout>
      )}
    </>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
