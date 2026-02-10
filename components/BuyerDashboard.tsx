
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { User, UserRole, ProductListing } from '../types';
import { db } from '../services/firebase';
import { ref, onValue } from 'firebase/database';
import { Search, MapPin, Phone, Mail, User as UserIcon, Sprout, ShoppingBag, X, MessageSquare, Briefcase, Users } from 'lucide-react';

const BuyerDashboard: React.FC = () => {
  const { t, user: currentUser, openChat } = useApp();
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [viewMode, setViewMode] = useState<'farmers' | 'buyers'>('farmers');

  useEffect(() => {
    const usersRef = ref(db, 'users');
    const unsubscribe = onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setUsers(Object.values(data));
      } else {
        setUsers([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredUsers = users.filter(u => 
    u.id !== currentUser?.id && 
    (viewMode === 'farmers' ? u.role === UserRole.FARMER : u.role === UserRole.BUYER) &&
    (
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.role === UserRole.FARMER && u.crops?.some(c => c.toLowerCase().includes(searchTerm.toLowerCase())))
    )
  );

  return (
    <div className="space-y-6 pb-20 relative">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white shadow-lg">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div>
                  <h2 className="text-3xl font-bold mb-2">{t('marketplace' as any)}</h2>
                  <p className="opacity-90 max-w-lg">
                      Find local farmers, view their listed crops, or connect with other buyers in the community.
                  </p>
              </div>
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <ShoppingBag size={32} />
              </div>
          </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center -mt-6 mb-8 max-w-4xl mx-auto">
          {/* Search Bar */}
          <div className="relative flex-1 w-full shadow-lg rounded-xl overflow-hidden">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
                type="text" 
                placeholder={t(viewMode === 'farmers' ? 'searchFarmers' : 'Search buyers...' as any)}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-800 text-gray-800 dark:text-white outline-none"
            />
          </div>

          {/* Category Tabs */}
          <div className="bg-white dark:bg-slate-800 p-1 rounded-xl shadow-lg flex gap-1 w-full md:w-auto">
              <button
                onClick={() => setViewMode('farmers')}
                className={`flex-1 md:flex-none px-6 py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                    viewMode === 'farmers' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
                }`}
              >
                  <Sprout size={16} />
                  {t('farmers')}
              </button>
              <button
                onClick={() => setViewMode('buyers')}
                className={`flex-1 md:flex-none px-6 py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                    viewMode === 'buyers' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
                }`}
              >
                  <Users size={16} />
                  {t('buyers' as any)}
              </button>
          </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {[1,2,3].map(i => (
             <div key={i} className="h-64 bg-gray-100 dark:bg-slate-800 rounded-2xl animate-pulse"></div>
           ))}
        </div>
      ) : filteredUsers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map(u => (
            <div 
                key={u.id} 
                onClick={() => setSelectedUser(u)}
                className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-100 dark:border-slate-700 hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer group"
            >
                
                <div className="flex items-start gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 dark:bg-slate-700 flex-shrink-0 border-2 border-white dark:border-slate-600 shadow-md">
                        {u.photoURL ? (
                            <img src={u.photoURL} alt={u.name} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <UserIcon className="text-gray-400 w-8 h-8" />
                            </div>
                        )}
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white group-hover:text-blue-600 transition-colors">{u.name}</h3>
                        <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 mt-1">
                            <MapPin size={14} className={viewMode === 'farmers' ? "text-green-500" : "text-blue-500"} />
                            {u.location || 'Unknown Location'}
                        </div>
                    </div>
                </div>

                <div className="flex-1">
                    {viewMode === 'farmers' ? (
                        <>
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                                <Sprout size={12} /> {t('selling' as any)}
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {u.crops && u.crops.length > 0 ? (
                                    u.crops.slice(0, 4).map(crop => (
                                        <span key={crop} className="inline-block px-2 py-1 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-xs font-medium rounded-md border border-green-100 dark:border-green-800">
                                            {crop}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-sm text-gray-400 italic">No crops listed</span>
                                )}
                                {u.crops && u.crops.length > 4 && (
                                    <span className="text-xs text-gray-400 py-1 px-1">+{u.crops.length - 4} more</span>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="bg-gray-50 dark:bg-slate-700/50 p-3 rounded-xl min-h-[80px]">
                            <p className="text-sm text-gray-600 dark:text-gray-300 italic line-clamp-3">
                                "{u.bio || 'Looking for fresh, high-quality local produce directly from farmers.'}"
                            </p>
                        </div>
                    )}
                </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-gray-300 dark:border-slate-700">
             <div className="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserIcon className="text-gray-400" size={32} />
             </div>
             <p className="text-gray-500 dark:text-gray-400 font-medium">No {viewMode} found matching your search.</p>
        </div>
      )}

      {/* USER PROFILE MODAL */}
      {selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setSelectedUser(null)}
              ></div>
              <div className="relative w-full max-w-3xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
                  {/* Modal Header */}
                  <div className={`h-32 bg-gradient-to-r ${viewMode === 'farmers' ? 'from-green-500 to-emerald-600' : 'from-blue-500 to-indigo-600'} relative shrink-0`}>
                      <button 
                        onClick={() => setSelectedUser(null)}
                        className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors"
                      >
                          <X size={20} />
                      </button>
                      
                      <div className="absolute -bottom-10 left-8">
                         <div className="w-24 h-24 rounded-full border-4 border-white dark:border-slate-800 bg-gray-100 overflow-hidden shadow-lg">
                             {selectedUser.photoURL ? (
                                <img src={selectedUser.photoURL} alt={selectedUser.name} className="w-full h-full object-cover" />
                             ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <UserIcon className="text-gray-400 w-10 h-10" />
                                </div>
                             )}
                         </div>
                      </div>
                  </div>

                  <div className="pt-12 px-8 pb-8 overflow-y-auto custom-scrollbar">
                      <div className="flex justify-between items-start mb-6">
                         <div>
                             <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{selectedUser.name}</h2>
                             <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm mt-1">
                                 <MapPin size={14} />
                                 {selectedUser.location}
                             </div>
                             {selectedUser.experience && (
                                 <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-xs font-medium mt-2 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded w-fit">
                                     <Briefcase size={12} /> {selectedUser.experience} Experience
                                 </div>
                             )}
                         </div>
                         <button 
                            onClick={() => {
                                openChat(selectedUser.id);
                                setSelectedUser(null);
                            }}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-blue-500/30 transition-all transform hover:scale-105"
                         >
                             <MessageSquare size={18} />
                             {t('chatWith')}
                         </button>
                      </div>

                      <div className="grid md:grid-cols-3 gap-8">
                          {/* Left Col: Info */}
                          <div className="md:col-span-1 space-y-6">
                              <div>
                                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-3">About</h4>
                                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed italic">
                                      "{selectedUser.bio || 'No bio provided.'}"
                                  </p>
                              </div>
                              
                              <div>
                                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-3">Contact</h4>
                                  <div className="space-y-3">
                                      {selectedUser.phoneNumber ? (
                                          <a href={`tel:${selectedUser.phoneNumber}`} className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 hover:text-green-600 p-2 rounded-lg bg-gray-50 dark:bg-slate-700/50">
                                              <Phone size={16} className="text-green-500" />
                                              {selectedUser.phoneNumber}
                                          </a>
                                      ) : <span className="text-xs text-gray-400 italic">No phone linked</span>}
                                      
                                      {selectedUser.email ? (
                                          <a href={`mailto:${selectedUser.email}`} className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600 p-2 rounded-lg bg-gray-50 dark:bg-slate-700/50">
                                              <Mail size={16} className="text-blue-500" />
                                              {selectedUser.email}
                                          </a>
                                      ) : <span className="text-xs text-gray-400 italic">No email linked</span>}
                                  </div>
                              </div>
                          </div>

                          {/* Right Col: Details / Listings */}
                          <div className="md:col-span-2">
                              {viewMode === 'farmers' ? (
                                  <>
                                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-4">Product Listings</h4>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {selectedUser.listings && selectedUser.listings.length > 0 ? (
                                            selectedUser.listings.map((item, idx) => (
                                                <div key={idx} className="p-4 rounded-xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm hover:shadow-md transition-shadow">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <h5 className="font-bold text-gray-800 dark:text-white">{item.name}</h5>
                                                        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                                                            item.available 
                                                            ? 'text-green-600 border-green-200 bg-green-50 dark:bg-green-900/20' 
                                                            : 'text-gray-400 border-gray-200 bg-gray-50'
                                                        }`}>
                                                            {item.available ? 'In Stock' : 'Out of Stock'}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 h-8">
                                                        {item.description || 'Fresh produce directly from the farm.'}
                                                    </p>
                                                    <div className="flex items-end justify-between mt-auto">
                                                        <div>
                                                            <span className="text-lg font-bold text-green-600 dark:text-green-400">₹{item.price}</span>
                                                            <span className="text-xs text-gray-400"> / {item.unit}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="col-span-2 text-center py-8 bg-gray-50 dark:bg-slate-700/30 rounded-xl border border-dashed border-gray-200 dark:border-slate-600">
                                                <p className="text-gray-500 dark:text-gray-400 text-sm">No products listed by this farmer.</p>
                                            </div>
                                        )}
                                    </div>
                                  </>
                              ) : (
                                  <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-xl border border-blue-100 dark:border-blue-900/30">
                                      <h4 className="text-sm font-bold text-blue-800 dark:text-blue-300 uppercase tracking-wide mb-2">Buyer Profile</h4>
                                      <p className="text-sm text-gray-700 dark:text-gray-300">
                                          This user is a registered buyer on SmartGrow. Connect with them to discuss bulk orders, delivery requirements, or regular supply contracts.
                                      </p>
                                  </div>
                              )}
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default BuyerDashboard;
