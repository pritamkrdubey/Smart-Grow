
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { CROP_DATABASE } from '../constants';
import { generatePredictionAnalysis } from '../services/geminiService';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine 
} from 'recharts';
import { 
  BrainCircuit, ChevronDown, CalendarDays, AlertTriangle, 
  TrendingUp, Leaf, CheckCircle, Loader2, Thermometer, Droplets, RefreshCw, Search
} from 'lucide-react';

const Predictions: React.FC = () => {
  const { t, theme, sensorData, language } = useApp();
  const [selectedCropId, setSelectedCropId] = useState(CROP_DATABASE[0].id);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Simulated Historical Data (Last 3 Days) + Forecast (Next 3 Days)
  const [data, setData] = useState<any[]>([]);

  const selectedCrop = CROP_DATABASE.find(c => c.id === selectedCropId) || CROP_DATABASE[0];

   // Filter crops based on search
   const filteredCrops = CROP_DATABASE.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Function to generate data snapshot and AI prediction
  const refreshForecast = useCallback(async () => {
    // 1. Capture current sensor snapshot
    const baseTemp = sensorData.temperature;
    const baseHum = sensorData.humidity;
    
    // 2. Generate Chart Data based on this snapshot
    // Past 3 Days (Historical)
    const history = [
        { day: 'Day -3', type: 'History', temp: baseTemp - 2, hum: baseHum + 5 },
        { day: 'Day -2', type: 'History', temp: baseTemp - 1, hum: baseHum + 2 },
        { day: 'Yesterday', type: 'History', temp: baseTemp - 0.5, hum: baseHum - 2 },
    ];
    
    // Today
    const today = { day: 'Today', type: 'Current', temp: baseTemp, hum: baseHum };

    // Next 3 Days (Forecast - Simulated Rise)
    const forecast = [
        { day: 'Tomorrow', type: 'Forecast', temp: baseTemp + 1.5, hum: baseHum - 5 },
        { day: 'Day +2', type: 'Forecast', temp: baseTemp + 2.5, hum: baseHum - 8 },
        { day: 'Day +3', type: 'Forecast', temp: baseTemp + 3.0, hum: baseHum - 10 },
    ];

    setData([...history, today, ...forecast]);

    // 3. Trigger AI Analysis
    if (selectedCrop) {
        setLoading(true);
        // Simulate slight delay for "Thinking"
        const result = await generatePredictionAnalysis(selectedCrop.name, baseTemp, baseHum, 60, language);
        setAnalysis(result);
        setLoading(false);
    }
  }, [selectedCropId, sensorData.temperature, sensorData.humidity, language, selectedCrop]);

  // Initial Load & Crop Change - Only run once per crop selection, NOT on every sensor update
  useEffect(() => {
    refreshForecast();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCropId]); // IMPORTANT: sensorData is deliberately excluded to prevent auto-refreshing

  return (
    <div className="space-y-6 pb-20">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h2 className="text-2xl font-bold dark:text-white flex items-center gap-2">
                <BrainCircuit className="text-purple-600" />
                {t('predictions')}
            </h2>
            <p className="text-gray-500 text-sm">AI-driven insights based on data snapshot</p>
        </div>
        
        <div className="flex gap-3">
             {/* Searchable Custom Dropdown */}
            <div className="relative w-full md:w-64" ref={dropdownRef}>
                <div 
                    className="flex items-center justify-between bg-white dark:bg-slate-800 border border-purple-500 text-gray-800 dark:text-white px-4 py-2 rounded-lg cursor-pointer shadow-sm"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                    <span className="truncate font-medium">{selectedCrop.name}</span>
                    <ChevronDown size={16} className="text-purple-600 shrink-0 ml-2" />
                </div>

                {isDropdownOpen && (
                    <div className="absolute top-full left-0 mt-2 w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-2 border-b border-gray-100 dark:border-slate-700 sticky top-0 bg-white dark:bg-slate-800 z-10">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                                <input 
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search crop..."
                                    className="w-full pl-9 pr-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-1 focus:ring-purple-500 dark:text-white"
                                    autoFocus
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </div>
                        </div>
                        <div className="max-h-60 overflow-y-auto custom-scrollbar">
                            {filteredCrops.length > 0 ? (
                                filteredCrops.map(crop => (
                                    <div 
                                        key={crop.id}
                                        onClick={() => {
                                            setSelectedCropId(crop.id);
                                            setIsDropdownOpen(false);
                                            setSearchTerm('');
                                        }}
                                        className={`px-4 py-2 text-sm cursor-pointer transition-colors ${
                                            selectedCropId === crop.id 
                                            ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 font-medium' 
                                            : 'hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300'
                                        }`}
                                    >
                                        {crop.name}
                                    </div>
                                ))
                            ) : (
                                <div className="px-4 py-3 text-sm text-gray-500 text-center">No crops found</div>
                            )}
                        </div>
                    </div>
                )}
            </div>
            
            <button 
                onClick={refreshForecast}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                disabled={loading}
            >
                {loading ? <Loader2 className="animate-spin" size={18} /> : <RefreshCw size={18} />}
                <span className="hidden md:inline">{t('generatePrediction')}</span>
            </button>
        </div>
      </div>

      {/* Main Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-slate-700">
             <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-lg dark:text-white">{t('predictedTrend')}</h3>
                <div className="flex gap-4 text-xs font-medium">
                    <span className="flex items-center gap-1 text-gray-500">
                        <span className="w-2 h-2 rounded-full bg-gray-400"></span> {t('past3Days')}
                    </span>
                    <span className="flex items-center gap-1 text-purple-600">
                        <span className="w-2 h-2 rounded-full bg-purple-500"></span> {t('next3Days')}
                    </span>
                </div>
            </div>

            <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                    </defs>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                    <Tooltip 
                        contentStyle={{ 
                            borderRadius: '8px', 
                            border: 'none', 
                            backgroundColor: theme === 'dark' ? '#1e293b' : '#fff',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                            color: theme === 'dark' ? '#fff' : '#000'
                        }}
                    />
                    <ReferenceLine x="Today" stroke="#94a3b8" strokeDasharray="3 3" label={{ position: 'top', value: 'Today', fill: '#94a3b8', fontSize: 10 }} />
                    <Area 
                        type="monotone" 
                        dataKey="temp" 
                        stroke="#8b5cf6" 
                        strokeWidth={3} 
                        fillOpacity={1} 
                        fill="url(#colorTemp)" 
                        name={t('temp')} 
                    />
                    <Area 
                        type="monotone" 
                        dataKey="hum" 
                        stroke="#3b82f6" 
                        strokeWidth={2} 
                        fillOpacity={0} 
                        strokeDasharray="5 5"
                        name={t('humidity')} 
                    />
                </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Forecast Cards */}
        <div className="space-y-4">
            <h3 className="font-semibold text-lg dark:text-white px-2">{t('forecast')}</h3>
            {data.slice(-3).map((day, idx) => (
                <div key={idx} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-100 dark:border-slate-700 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-purple-50 dark:bg-purple-900/30 p-2 rounded-lg">
                            <CalendarDays className="text-purple-600 dark:text-purple-400" size={20} />
                        </div>
                        <div>
                            <p className="font-bold text-gray-800 dark:text-white">{day.day}</p>
                            <p className="text-xs text-gray-500">{t('forecast')}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="flex items-center gap-1 justify-end text-sm font-semibold text-gray-800 dark:text-gray-200">
                            <Thermometer size={14} className="text-red-500" /> {day.temp.toFixed(1)}°C
                        </div>
                         <div className="flex items-center gap-1 justify-end text-sm text-gray-500">
                            <Droplets size={14} className="text-blue-500" /> {day.hum.toFixed(0)}%
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* AI Risk & Action Plan */}
      <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-l-4 border-l-amber-500 border-gray-100 dark:border-slate-700">
               <div className="flex items-center gap-2 mb-4">
                   <AlertTriangle className="text-amber-500" />
                   <h3 className="text-xl font-bold dark:text-white">{t('riskAssessment')}</h3>
               </div>
               <div className="space-y-4">
                   <div className="p-4 bg-amber-50 dark:bg-amber-900/10 rounded-xl">
                       <p className="text-amber-800 dark:text-amber-200 font-medium">
                           {loading ? t('generating') : (analysis ? "Analysis Ready" : "Select a crop to generate prediction")}
                       </p>
                   </div>
                    {!loading && analysis && (
                        <div className="prose dark:prose-invert max-w-none text-sm text-gray-600 dark:text-gray-300 whitespace-pre-line">
                            {analysis}
                        </div>
                    )}
               </div>
          </div>

           <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-l-4 border-l-green-500 border-gray-100 dark:border-slate-700">
               <div className="flex items-center gap-2 mb-4">
                   <Leaf className="text-green-500" />
                   <h3 className="text-xl font-bold dark:text-white">{t('actionPlan')}</h3>
               </div>
               {loading ? (
                   <div className="flex flex-col items-center justify-center h-40 opacity-50">
                       <Loader2 className="animate-spin mb-2" />
                       <p>{t('generating')}</p>
                   </div>
               ) : (
                   <div className="space-y-3">
                       <ActionItem text="Monitor soil moisture levels closely for the next 24h." />
                       <ActionItem text="Ensure irrigation pump is set to Auto mode." />
                       <ActionItem text={`Check ${selectedCrop?.name} for early signs of heat stress.`} />
                   </div>
               )}
          </div>
      </div>
    </div>
  );
};

const ActionItem = ({ text }: { text: string }) => (
    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
        <CheckCircle className="text-green-500 mt-0.5 shrink-0" size={18} />
        <span className="text-gray-700 dark:text-gray-300 text-sm font-medium">{text}</span>
    </div>
);

export default Predictions;
