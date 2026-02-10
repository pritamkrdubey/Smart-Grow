
import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CROP_DATABASE } from '../constants';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Thermometer, Droplets, Archive, Sun, AlertTriangle, CheckCircle, ChevronDown, Search } from 'lucide-react';

const Analytics: React.FC = () => {
  const { sensorData, t, theme } = useApp();
  const [selectedCropId, setSelectedCropId] = useState(CROP_DATABASE[0].id);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  // Mock Historical Data
  const chartData = [
    { time: '08:00', temp: 22, hum: 60, soil: 45 },
    { time: '10:00', temp: 24, hum: 55, soil: 44 },
    { time: '12:00', temp: 28, hum: 45, soil: 42 },
    { time: '14:00', temp: 29, hum: 40, soil: 40 },
    { time: '16:00', temp: 27, hum: 48, soil: 43 },
    { time: '18:00', temp: 25, hum: 55, soil: 45 },
    { time: '20:00', temp: 23, hum: 65, soil: 46 },
  ];

  const getStatus = (current: number, min: number, max: number) => {
    if (current < min) return { status: 'tooLow', color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' };
    if (current > max) return { status: 'tooHigh', color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30' };
    return { status: 'optimal', color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30' };
  };

  const ComparisonCard = ({ 
    label, 
    value, 
    unit, 
    ideal, 
    icon: Icon 
  }: { label: string, value: number, unit: string, ideal: { min: number, max: number }, icon: any }) => {
    const { status, color, bg } = getStatus(value, ideal.min, ideal.max);
    
    return (
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg bg-gray-50 dark:bg-slate-700`}>
              <Icon size={20} className="text-gray-600 dark:text-gray-300" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
              <h4 className="text-xl font-bold dark:text-white">{value}{unit}</h4>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-bold ${bg} ${color} flex items-center gap-1`}>
             {status === 'optimal' ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
             {t(status as any)}
          </div>
        </div>

        <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>{t('current')}</span>
                <span>{t('idealRange')}: {ideal.min} - {ideal.max}{unit}</span>
            </div>
            {/* Visual Bar */}
            <div className="h-2 w-full bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden relative">
                {/* Ideal Zone Marker (Simplified visual) */}
                 <div className="absolute top-0 bottom-0 bg-green-200 dark:bg-green-900/50" 
                      style={{ 
                          left: '20%', 
                          width: '60%' 
                      }} 
                 />
                 {/* Current Value Marker - Clamped for visual safety */}
                 <div className={`absolute top-0 bottom-0 w-2 rounded-full transition-all duration-500 ${
                     status === 'optimal' ? 'bg-green-500' : status === 'tooLow' ? 'bg-blue-500' : 'bg-red-500'
                 }`}
                     style={{ 
                         left: `${Math.min(100, Math.max(0, (value / (ideal.max * 1.5)) * 100))}%` 
                     }}
                 />
            </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 pb-10">
      
      {/* Header & Crop Selection */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold dark:text-white">{t('cropAnalysis')}</h2>
        
        {/* Searchable Custom Dropdown */}
        <div className="relative w-full md:w-72" ref={dropdownRef}>
            <div 
                className="flex items-center justify-between bg-white dark:bg-slate-800 border border-green-500 text-gray-800 dark:text-white px-4 py-2 rounded-lg cursor-pointer shadow-sm"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
                <span className="truncate font-medium">{selectedCrop.name}</span>
                <ChevronDown size={16} className="text-green-600 shrink-0 ml-2" />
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
                                className="w-full pl-9 pr-3 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-1 focus:ring-green-500 dark:text-white"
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
                                        ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 font-medium' 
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
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ComparisonCard 
            label={t('temp')} 
            value={sensorData.temperature} 
            unit="°C" 
            ideal={selectedCrop.idealTemp} 
            icon={Thermometer} 
        />
        <ComparisonCard 
            label={t('humidity')} 
            value={sensorData.humidity} 
            unit="%" 
            ideal={selectedCrop.idealHumidity} 
            icon={Droplets} 
        />
        <ComparisonCard 
            label={t('soil')} 
            value={sensorData.soilMoisture} 
            unit="%" 
            ideal={selectedCrop.idealSoil} 
            icon={Archive} 
        />
        <ComparisonCard 
            label={t('light')} 
            value={sensorData.lightIntensity} 
            unit=" lx" 
            ideal={selectedCrop.idealLight} 
            icon={Sun} 
        />
      </div>

      {/* Historical Data Charts */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-slate-700">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-lg dark:text-white">{t('analytics')} & {t('compareReadings')}</h3>
            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded">Last 12 Hours</span>
          </div>
          
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorHum" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ 
                      borderRadius: '8px', 
                      border: 'none', 
                      backgroundColor: theme === 'dark' ? '#1e293b' : '#fff',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      color: theme === 'dark' ? '#fff' : '#000'
                  }}
                />
                <Area type="monotone" dataKey="temp" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorTemp)" name={t('temp')} />
                <Area type="monotone" dataKey="hum" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorHum)" name={t('humidity')} />
                <Line type="monotone" dataKey="soil" stroke="#d97706" strokeWidth={2} dot={false} name={t('soil')} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
      </div>
    </div>
  );
};

export default Analytics;
