
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { User, UserRole } from '../types';
import { db } from '../services/firebase';
import { ref, onValue } from 'firebase/database';
import { Search, MapPin, UserPlus, UserCheck, MessageSquare, Briefcase, User as UserIcon } from 'lucide-react';

const Community: React.FC = () => {
  const { user: currentUser, t, addToast, openChat } = useApp();
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [connectedUsers, setConnectedUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    const usersRef = ref(db, 'users');
    const unsubscribe = onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      let userList: User[] = [];
      if (data) {
        userList = Object.values(data);
      }
      
      // Filter out the current user from the list
      const filteredUsers = userList.filter(u => u.id !== currentUser?.id);
      setUsers(filteredUsers);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const handleConnect = (userId: string) => {
    setConnectedUsers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(userId)) {
        newSet.delete(userId);
      } else {
        newSet.add(userId);
        addToast(t('connected' as any), 'success');
      }
      return newSet;
    });
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h2 className="text-2xl font-bold dark:text-white">{t('farmersCommunity')}</h2>
           <p className="text-gray-500 dark:text-gray-400 text-sm">Connect with {users.length} other farmers</p>
        </div>

        <div className="relative w-full md:w-72">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
           <input 
             type="text" 
             placeholder={t('searchFarmers' as any)}
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-white focus:ring-2 focus:ring-green-500 outline-none"
           />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
           {[1,2,3,4].map(i => (
             <div key={i} className="h-64 bg-gray-100 dark:bg-slate-800 rounded-2xl animate-pulse"></div>
           ))}
        </div>
      ) : filteredUsers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredUsers.map(user => (
            <div key={user.id} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-100 dark:border-slate-700 hover:shadow-lg transition-all duration-300 flex flex-col items-center text-center group relative overflow-hidden">
                
                {/* Decorative Background */}
                <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10"></div>

                <div className="relative mb-4">
                    <div className="w-24 h-24 rounded-full border-4 border-white dark:border-slate-800 shadow-md overflow-hidden bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
                        {user.photoURL ? (
                            <img src={user.photoURL} alt={user.name} className="w-full h-full object-cover" />
                        ) : (
                            <UserIcon className="w-10 h-10 text-gray-400" />
                        )}
                    </div>
                </div>

                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1">{user.name}</h3>
                
                <div className="flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400 mb-3 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full uppercase tracking-wide">
                    <Briefcase size={12} />
                    {user.role}
                </div>

                <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <MapPin size={14} />
                    {user.location || 'Unknown Location'}
                </div>

                {user.bio && (
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-6 line-clamp-2">
                        "{user.bio}"
                    </p>
                )}

                <div className="mt-auto w-full grid grid-cols-2 gap-3">
                    <button 
                        onClick={() => handleConnect(user.id)}
                        className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                            connectedUsers.has(user.id)
                            ? 'bg-green-600 text-white shadow-lg shadow-green-500/20'
                            : 'bg-white dark:bg-slate-700 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-800 hover:bg-green-50 dark:hover:bg-green-900/20'
                        }`}
                    >
                        {connectedUsers.has(user.id) ? <UserCheck size={16} /> : <UserPlus size={16} />}
                        {connectedUsers.has(user.id) ? t('connected' as any) : t('connect' as any)}
                    </button>
                    <button 
                        onClick={() => openChat(user.id)}
                        className="flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium bg-gray-50 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors"
                    >
                        <MessageSquare size={16} />
                        Message
                    </button>
                </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-gray-300 dark:border-slate-700">
             <div className="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserIcon className="text-gray-400" size={32} />
             </div>
             <p className="text-gray-500 dark:text-gray-400 font-medium">No other farmers found.</p>
        </div>
      )}
    </div>
  );
};

export default Community;
