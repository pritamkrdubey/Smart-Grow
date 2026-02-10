
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  AlertTriangle, CheckCircle, Info, Bell, Trash2, Check, Filter, 
  ArrowRight, Thermometer, Droplets, Zap
} from 'lucide-react';
import { Alert } from '../types';

const Alerts: React.FC = () => {
  const { alerts, deleteAlert, markAllRead, t, devices, toggleDevice, addToast } = useApp();
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');

  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'all') return true;
    return alert.type === filter;
  });

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical': return <AlertTriangle className="text-red-500" size={24} />;
      case 'warning': return <AlertTriangle className="text-amber-500" size={24} />;
      default: return <Info className="text-blue-500" size={24} />;
    }
  };

  const getAlertColor = (type: string) => {
      switch (type) {
        case 'critical': return 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800';
        case 'warning': return 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800';
        default: return 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800';
      }
  };

  const handleSmartAction = (alert: Alert) => {
      if (!alert.deviceId) return;

      const device = devices.find(d => d.id === alert.deviceId);
      if (!device) return;

      // Smart Logic:
      // Most alerts (High Temp, Low Moisture) require the device to be ON to fix the issue.
      if (!device.isOn) {
          toggleDevice(device.id);
          // Alert is considered "handled" once the device is activated
          deleteAlert(alert.id); 
      } else {
          addToast(`${device.name} is already active`, 'info');
          // Still delete the alert as the user has acknowledged/checked it
          deleteAlert(alert.id);
      }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h2 className="text-2xl font-bold dark:text-white flex items-center gap-2">
             <Bell className="text-gray-600 dark:text-gray-300" />
             {t('alerts')}
           </h2>
           <p className="text-gray-500 text-sm">
             You have {alerts.length} notifications ({alerts.filter(a => a.type === 'critical').length} critical)
           </p>
        </div>

        <div className="flex gap-2">
             <button 
                onClick={markAllRead}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors border border-gray-200 dark:border-slate-700"
             >
                 <Check size={16} /> <span className="hidden sm:inline">{t('markAllRead')}</span>
             </button>
             {/* Note: clearAll logic would just loop deleteAlert, simplified here as markAllRead is main action */}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
          {(['all', 'critical', 'warning', 'info'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-full text-sm font-medium capitalize whitespace-nowrap transition-colors ${
                    filter === f 
                    ? 'bg-green-600 text-white shadow-md shadow-green-500/20' 
                    : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700'
                }`}
              >
                  {t(f === 'all' ? 'recentAlerts' : f as any)}
              </button>
          ))}
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
          {filteredAlerts.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-gray-300 dark:border-slate-700">
                  <div className="w-16 h-16 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="text-green-500" size={32} />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 font-medium">{t('noAlerts')}</p>
              </div>
          ) : (
              filteredAlerts.map(alert => (
                  <div 
                    key={alert.id} 
                    className={`p-4 rounded-xl border flex flex-col md:flex-row gap-4 relative group transition-all duration-300 hover:shadow-md ${getAlertColor(alert.type)}`}
                  >
                      {/* Icon */}
                      <div className="flex-shrink-0 pt-1">
                          {getAlertIcon(alert.type)}
                      </div>

                      {/* Content */}
                      <div className="flex-1">
                          <div className="flex justify-between items-start">
                              <h4 className="font-bold text-gray-800 dark:text-gray-100 mb-1">
                                  {alert.type.toUpperCase()} ALERT
                              </h4>
                              <span className="text-xs text-gray-500 dark:text-gray-400 bg-white/50 dark:bg-black/20 px-2 py-1 rounded">
                                  {new Date(alert.timestamp).toLocaleTimeString()}
                              </span>
                          </div>
                          <p className="text-gray-700 dark:text-gray-300 text-sm mb-3">
                              {alert.message}
                          </p>

                          {/* Smart Action Button (if linked to a device) */}
                          {alert.deviceId && (
                              <div className="flex items-center gap-2 mt-2">
                                  <button 
                                    onClick={() => handleSmartAction(alert)}
                                    className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-800 text-sm font-medium rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-slate-600"
                                  >
                                      <Zap size={14} className="text-amber-500" />
                                      {t('fixIssue')}
                                      <ArrowRight size={14} className="opacity-50" />
                                  </button>
                              </div>
                          )}
                      </div>

                      {/* Delete Action */}
                      <button 
                        onClick={() => deleteAlert(alert.id)}
                        className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      >
                          <Trash2 size={18} />
                      </button>
                  </div>
              ))
          )}
      </div>
    </div>
  );
};

export default Alerts;
