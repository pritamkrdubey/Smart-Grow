
import React from 'react';
import { useApp } from '../context/AppContext';
import { MOCK_USERS } from '../constants';
import { Trash2, Edit, AlertCircle } from 'lucide-react';

const AdminPanel: React.FC = () => {
  const { t, devices } = useApp();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold dark:text-white">{t('adminPanel')}</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Management */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-slate-700">
          <h3 className="font-semibold text-lg mb-4 dark:text-white">{t('farmers')}</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 dark:border-slate-700">
                  <th className="pb-3 text-sm font-medium text-gray-500">Name</th>
                  <th className="pb-3 text-sm font-medium text-gray-500">Location</th>
                  <th className="pb-3 text-sm font-medium text-gray-500">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {MOCK_USERS.map(u => (
                  <tr key={u.id} className="group">
                    <td className="py-3 text-gray-800 dark:text-gray-200">{u.name}</td>
                    <td className="py-3 text-gray-500">{u.location}</td>
                    <td className="py-3">
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="text-blue-500 hover:bg-blue-50 p-1 rounded"><Edit size={16}/></button>
                        <button className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 size={16}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Device Status */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-slate-700">
          <h3 className="font-semibold text-lg mb-4 dark:text-white">{t('devices')} & {t('status')}</h3>
          <div className="space-y-3">
            {devices.map(d => (
              <div key={d.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${d.isOn ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                  <div>
                    <p className="font-medium text-sm text-gray-800 dark:text-gray-200">{d.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{d.type} • {d.mode}</p>
                  </div>
                </div>
                {d.mode === 'manual' && d.isOn && (
                  <AlertCircle size={16} className="text-amber-500" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
