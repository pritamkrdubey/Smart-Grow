
import React from 'react';
import { useApp } from '../context/AppContext';
import { Power, Fan, Droplets, Lightbulb, Zap, Plus, Minus, CloudFog, Settings2 } from 'lucide-react';

const Controls: React.FC = () => {
  const { devices, toggleDevice, setMode, updateDeviceValue, t } = useApp();

  const getIcon = (type: string) => {
    switch (type) {
      case 'pump': return Droplets;
      case 'fan': return Fan;
      case 'light': return Lightbulb;
      case 'humidifier': return CloudFog;
      default: return Zap;
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold dark:text-white flex items-center gap-3">
            <Settings2 className="text-emerald-500" size={32} />
            {t('controls')}
        </h2>
        <span className="text-sm font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-4 py-1.5 rounded-full border border-emerald-100 dark:border-emerald-800">
          {devices.length} Devices Connected
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {devices.map((device) => {
          const Icon = getIcon(device.type);
          return (
            <div key={device.id} className={`relative overflow-hidden rounded-3xl p-1 transition-all duration-300 card-3d ${
              device.isOn 
                ? 'bg-gradient-to-br from-emerald-400 to-teal-500 shadow-xl shadow-emerald-500/20' 
                : 'bg-white dark:bg-slate-800 shadow-lg'
            }`}>
              
              <div className={`h-full rounded-[20px] p-6 flex flex-col justify-between ${
                  device.isOn ? 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl' : 'bg-white dark:bg-slate-800'
              }`}>
                  
                  <div className="flex justify-between items-start mb-6">
                    <div className={`p-4 rounded-2xl shadow-inner ${
                      device.isOn 
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 ring-2 ring-emerald-100 dark:ring-emerald-800' 
                        : 'bg-gray-100 text-gray-400 dark:bg-slate-700 dark:text-slate-500'
                    }`}>
                      <Icon size={32} />
                    </div>
                    <div className={`w-4 h-4 rounded-full shadow-sm border-2 border-white dark:border-slate-800 ${
                        device.isOn ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300 dark:bg-slate-600'
                    }`}></div>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">{device.name}</h3>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-6 flex items-center gap-1">
                        Last active: <span className="text-gray-700 dark:text-gray-300">{device.lastActive}</span>
                    </p>

                    {/* Special Controls for Humidifier */}
                    {device.type === 'humidifier' && device.value !== undefined && (
                        <div className="flex items-center justify-between mb-6 bg-gray-50 dark:bg-slate-700/50 p-2 rounded-2xl border border-gray-100 dark:border-slate-600">
                        <button 
                            onClick={() => updateDeviceValue(device.id, Math.max(0, device.value! - 5))}
                            className="p-2 rounded-xl bg-white dark:bg-slate-600 text-gray-600 dark:text-white shadow-sm hover:shadow-md transition-all active:scale-90 disabled:opacity-50"
                            disabled={!device.isOn}
                        >
                            <Minus size={16} />
                        </button>
                        <div className="text-center">
                            <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Target</span>
                            <span className={`text-lg font-bold font-mono ${device.isOn ? 'text-gray-800 dark:text-white' : 'text-gray-400'}`}>
                                {device.value}{device.unit}
                            </span>
                        </div>
                        <button 
                            onClick={() => updateDeviceValue(device.id, Math.min(100, device.value! + 5))}
                            className="p-2 rounded-xl bg-white dark:bg-slate-600 text-gray-600 dark:text-white shadow-sm hover:shadow-md transition-all active:scale-90 disabled:opacity-50"
                            disabled={!device.isOn}
                        >
                            <Plus size={16} />
                        </button>
                        </div>
                    )}

                    <div className="flex items-center justify-between pt-6 border-t border-gray-100 dark:border-slate-700">
                        {/* Mode Toggle - Pill Shape */}
                        <div className="flex items-center bg-gray-100 dark:bg-slate-700 rounded-full p-1 shadow-inner">
                        <button
                            onClick={() => setMode(device.id, 'auto')}
                            className={`px-4 py-1.5 text-xs font-bold rounded-full transition-all duration-300 ${
                            device.mode === 'auto' 
                                ? 'bg-white dark:bg-slate-600 text-emerald-600 dark:text-emerald-400 shadow-sm' 
                                : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            {t('auto')}
                        </button>
                        <button
                            onClick={() => setMode(device.id, 'manual')}
                            className={`px-4 py-1.5 text-xs font-bold rounded-full transition-all duration-300 ${
                            device.mode === 'manual' 
                                ? 'bg-white dark:bg-slate-600 text-emerald-600 dark:text-emerald-400 shadow-sm' 
                                : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            {t('manual')}
                        </button>
                        </div>

                        {/* Power Button - 3D Clickable */}
                        <button
                        onClick={() => toggleDevice(device.id)}
                        className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 shadow-lg ${
                            device.isOn
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-emerald-500/40'
                            : 'bg-white dark:bg-slate-600 text-gray-400 dark:text-gray-300 border border-gray-200 dark:border-slate-500'
                        }`}
                        >
                        <Power size={20} strokeWidth={3} />
                        </button>
                    </div>
                  </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Controls;
