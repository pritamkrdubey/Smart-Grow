

import React from 'react';
import { useApp } from '../context/AppContext';
import { Thermometer, Droplets, Fan, Lightbulb, CloudFog } from 'lucide-react';

const GreenhouseMap: React.FC = () => {
  const { t, devices } = useApp();

  // Find devices to check status
  const fanDevice = devices.find(d => d.type === 'fan');
  const isFanOn = fanDevice ? fanDevice.isOn : false;
  
  const lightDevice = devices.find(d => d.type === 'light');
  const isLightOn = lightDevice ? lightDevice.isOn : false;

  const pumpDevice = devices.find(d => d.type === 'pump');
  const isPumpOn = pumpDevice ? pumpDevice.isOn : false;

  const humidifierDevice = devices.find(d => d.type === 'humidifier');
  const isHumidifierOn = humidifierDevice ? humidifierDevice.isOn : false;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-200 dark:border-slate-700">
      <h3 className="font-semibold text-lg mb-6 dark:text-white">{t('greenhouseLayout')}</h3>
      
      <div className="relative w-full aspect-[16/9] md:aspect-video h-[300px] md:h-auto bg-green-50 dark:bg-slate-900/50 rounded-xl border-2 border-dashed border-green-200 dark:border-slate-600 overflow-hidden">
        {/* Greenhouse Structure Background */}
        <div className="absolute inset-0 opacity-10" 
             style={{ 
               backgroundImage: 'linear-gradient(45deg, #22c55e 25%, transparent 25%, transparent 75%, #22c55e 75%, #22c55e), linear-gradient(45deg, #22c55e 25%, transparent 25%, transparent 75%, #22c55e 75%, #22c55e)',
               backgroundSize: '20px 20px',
               backgroundPosition: '0 0, 10px 10px' 
             }}>
        </div>

        {/* Labels */}
        <div className="absolute top-2 left-4 text-xs font-bold text-green-800 dark:text-green-500 uppercase tracking-widest">Zone A - Vegetables</div>
        
        {/* Grow Lights - Center Top */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 flex flex-col items-center">
            <div className={`p-2 rounded-full shadow-lg border transition-all duration-300 ${
                isLightOn 
                ? 'bg-yellow-100 border-yellow-400 shadow-yellow-200 dark:bg-yellow-900/50 dark:border-yellow-600' 
                : 'bg-white dark:bg-slate-700 border-gray-200 dark:border-slate-600'
            }`}>
                <Lightbulb className={`w-6 h-6 transition-colors duration-300 ${
                    isLightOn 
                    ? 'text-yellow-500 fill-yellow-500' 
                    : 'text-gray-400 dark:text-gray-500'
                }`} />
            </div>
             <span className="mt-1 text-[10px] font-bold bg-white dark:bg-slate-800 px-1 rounded shadow-sm text-gray-600 dark:text-gray-300">Grow Lights</span>
        </div>

        {/* Humidifier (Replaced Heater) */}
        <div className={`absolute top-1/4 left-1/4 transition-all duration-300`}>
            <div className={`p-2 rounded-full shadow-lg border transition-colors ${
                isHumidifierOn 
                ? 'bg-purple-50 border-purple-400 shadow-purple-200 dark:bg-purple-900/30 dark:border-purple-600 animate-pulse' 
                : 'bg-white dark:bg-slate-700 border-purple-200 dark:border-purple-900/30'
            }`}>
                <CloudFog className={`w-5 h-5 transition-colors ${isHumidifierOn ? 'text-purple-600' : 'text-purple-400'}`} />
            </div>
            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-white dark:bg-slate-800 px-1 rounded shadow-sm text-center">Humidifier</span>
        </div>

        {/* Water / Pump */}
        <div className="absolute bottom-1/3 right-1/4">
            <div className={`p-2 rounded-full shadow-lg border transition-all duration-300 ${
                isPumpOn
                ? 'bg-blue-50 border-blue-400 shadow-blue-200 dark:bg-blue-900/30 dark:border-blue-600 animate-pulse'
                : 'bg-white dark:bg-slate-700 border-blue-200 dark:border-blue-900/30'
            }`}>
                <Droplets className={`w-5 h-5 transition-colors ${isPumpOn ? 'text-blue-600 fill-blue-600' : 'text-blue-400'}`} />
            </div>
            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-white dark:bg-slate-800 px-1 rounded shadow-sm">Water</span>
        </div>

         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-8">
            <div className={`bg-white dark:bg-slate-700 p-3 rounded-full shadow-xl border transition-colors duration-300 ${isFanOn ? 'border-green-400 shadow-green-200 dark:border-green-600' : 'border-gray-300 dark:border-slate-600'}`}>
                <Fan className={`text-gray-600 dark:text-gray-300 w-8 h-8 ${isFanOn ? 'animate-[spin_1s_linear_infinite] text-green-600 dark:text-green-400' : ''}`} />
            </div>
            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold bg-white dark:bg-slate-800 px-1 rounded shadow-sm">Fan</span>
        </div>

        <div className="absolute bottom-4 left-4 flex gap-2">
            <div className="flex items-center gap-1 text-[10px] bg-white dark:bg-slate-700 px-2 py-1 rounded shadow text-gray-600 dark:text-gray-300">
                <div className="w-2 h-2 rounded-full bg-green-500"></div> Active
            </div>
             <div className="flex items-center gap-1 text-[10px] bg-white dark:bg-slate-700 px-2 py-1 rounded shadow text-gray-600 dark:text-gray-300">
                <div className="w-2 h-2 rounded-full bg-gray-400"></div> Offline
            </div>
        </div>
      </div>
    </div>
  );
};

export default GreenhouseMap;
