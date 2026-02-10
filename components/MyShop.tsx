
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CROP_DATABASE } from '../constants';
import { Sprout, Plus, X, Search, CheckCircle, Save, Loader2, Store, DollarSign, Package, FileText, Trash2 } from 'lucide-react';
import { ProductListing } from '../types';

const MyShop: React.FC = () => {
  const { user, updateProfile, t, addToast } = useApp();
  const [listings, setListings] = useState<ProductListing[]>(user?.listings || []);
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [newProductName, setNewProductName] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('');
  const [newProductUnit, setNewProductUnit] = useState('kg');
  const [newProductDesc, setNewProductDesc] = useState('');
  
  const [cropSearch, setCropSearch] = useState('');

  const handleAddProduct = () => {
      if (!newProductName || !newProductPrice) {
          addToast("Please fill name and price", "error");
          return;
      }

      const newListing: ProductListing = {
          id: Date.now().toString(),
          name: newProductName,
          price: parseFloat(newProductPrice),
          unit: newProductUnit,
          description: newProductDesc,
          available: true
      };

      const updatedListings = [...listings, newListing];
      setListings(updatedListings);
      saveToProfile(updatedListings);
      
      // Reset Form
      setNewProductName('');
      setNewProductPrice('');
      setNewProductDesc('');
      setIsFormOpen(false);
  };

  const removeListing = (id: string) => {
      const updatedListings = listings.filter(l => l.id !== id);
      setListings(updatedListings);
      saveToProfile(updatedListings);
  };

  const toggleAvailability = (id: string) => {
      const updatedListings = listings.map(l => 
          l.id === id ? { ...l, available: !l.available } : l
      );
      setListings(updatedListings);
      saveToProfile(updatedListings);
  };

  const saveToProfile = async (updatedListings: ProductListing[]) => {
      setLoading(true);
      // Legacy support: also update 'crops' array for search tags
      const cropTags = updatedListings.map(l => l.name);
      await updateProfile({ listings: updatedListings, crops: cropTags });
      setLoading(false);
  };

  const filteredDatabaseCrops = CROP_DATABASE.filter(c => 
      c.name.toLowerCase().includes(cropSearch.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
       <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 text-white shadow-lg">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div>
                  <h2 className="text-3xl font-bold mb-2">{t('myShop' as any)}</h2>
                  <p className="opacity-90 max-w-lg">
                      Manage your products, set prices, and control availability for buyers in the Marketplace.
                  </p>
              </div>
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <Store size={32} />
              </div>
          </div>
      </div>

      {/* Add Product Section */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
          <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold dark:text-white flex items-center gap-2">
                  <Package className="text-green-500" size={20} />
                  Current Listings
              </h3>
              <button 
                onClick={() => setIsFormOpen(!isFormOpen)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm"
              >
                  {isFormOpen ? <X size={16} /> : <Plus size={16} />}
                  {isFormOpen ? 'Cancel' : t('addProduct')}
              </button>
          </div>

          {isFormOpen && (
              <div className="mb-8 p-6 bg-gray-50 dark:bg-slate-700/50 rounded-xl border border-gray-200 dark:border-slate-600 animate-in fade-in slide-in-from-top-2">
                  <h4 className="font-medium mb-4 text-gray-800 dark:text-white">New Product Details</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      {/* Product Name Search/Input */}
                      <div className="relative">
                           <label className="block text-xs font-medium text-gray-500 mb-1">Product Name</label>
                           <input 
                              type="text"
                              value={newProductName}
                              onChange={(e) => { setNewProductName(e.target.value); setCropSearch(e.target.value); }}
                              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-green-500 outline-none"
                              placeholder="e.g. Tomato"
                           />
                           {newProductName && cropSearch && filteredDatabaseCrops.length > 0 && (
                               <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                                   {filteredDatabaseCrops.map(c => (
                                       <div 
                                          key={c.id} 
                                          onClick={() => { setNewProductName(c.name); setCropSearch(''); }}
                                          className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-slate-700 cursor-pointer text-sm"
                                       >
                                           {c.name}
                                       </div>
                                   ))}
                               </div>
                           )}
                      </div>

                      <div className="flex gap-2">
                          <div className="flex-1">
                              <label className="block text-xs font-medium text-gray-500 mb-1">{t('price')} (₹)</label>
                              <input 
                                  type="number"
                                  value={newProductPrice}
                                  onChange={(e) => setNewProductPrice(e.target.value)}
                                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-green-500 outline-none"
                                  placeholder="0.00"
                              />
                          </div>
                          <div className="w-24">
                              <label className="block text-xs font-medium text-gray-500 mb-1">{t('unit')}</label>
                              <select 
                                  value={newProductUnit}
                                  onChange={(e) => setNewProductUnit(e.target.value)}
                                  className="w-full px-2 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-green-500 outline-none"
                              >
                                  <option value="kg">kg</option>
                                  <option value="quintal">quintal</option>
                                  <option value="piece">piece</option>
                                  <option value="dozen">dozen</option>
                              </select>
                          </div>
                      </div>

                      <div className="md:col-span-2">
                          <label className="block text-xs font-medium text-gray-500 mb-1">{t('description')}</label>
                          <textarea 
                              value={newProductDesc}
                              onChange={(e) => setNewProductDesc(e.target.value)}
                              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-green-500 outline-none resize-none"
                              placeholder="e.g. Fresh organic farm grown tomatoes"
                              rows={2}
                          />
                      </div>
                  </div>

                  <div className="flex justify-end">
                      <button 
                          onClick={handleAddProduct}
                          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm transition-colors"
                      >
                          Save Product
                      </button>
                  </div>
              </div>
          )}

          {/* Listings Grid */}
          <div className="grid gap-4">
              {listings.length > 0 ? (
                  listings.map((item) => (
                      <div key={item.id} className="flex flex-col md:flex-row items-center gap-4 p-4 border border-gray-100 dark:border-slate-700 rounded-xl hover:shadow-md transition-all bg-gray-50/30 dark:bg-slate-700/20">
                          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center text-green-600 dark:text-green-400 font-bold text-xl flex-shrink-0">
                              {item.name.charAt(0)}
                          </div>
                          
                          <div className="flex-1 text-center md:text-left">
                              <h4 className="font-bold text-gray-800 dark:text-white">{item.name}</h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">{item.description || 'No description'}</p>
                          </div>

                          <div className="flex items-center gap-6">
                              <div className="text-right">
                                  <p className="text-lg font-bold text-gray-800 dark:text-white">₹{item.price}</p>
                                  <p className="text-xs text-gray-500">per {item.unit}</p>
                              </div>

                              <button 
                                  onClick={() => toggleAvailability(item.id)}
                                  className={`px-3 py-1 rounded-full text-xs font-medium border ${
                                      item.available 
                                      ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400' 
                                      : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-slate-700 dark:text-gray-400'
                                  }`}
                              >
                                  {item.available ? t('available') : t('outOfStock')}
                              </button>

                              <button 
                                  onClick={() => removeListing(item.id)}
                                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                              >
                                  <Trash2 size={18} />
                              </button>
                          </div>
                      </div>
                  ))
              ) : (
                  <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                      <Store size={48} className="mx-auto mb-4 opacity-20" />
                      <p>{t('noProducts')}</p>
                  </div>
              )}
          </div>
      </div>
    </div>
  );
};

export default MyShop;
