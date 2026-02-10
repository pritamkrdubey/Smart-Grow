
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Thermometer, Droplets, Sun, Archive, CloudRain, 
  Wind, BrainCircuit, Loader2, ArrowUpRight, ArrowDownRight, CloudFog, Zap
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart 
} from 'recharts';
import { generateFarmingInsights } from '../services/geminiService';

const Dashboard: React.FC = () => {
  const { sensorData, t, language, user, devices, theme } = useApp();
  const [aiInsight, setAiInsight] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  // Mock Weather Data
  const weather = { temp: 28, condition: 'Sunny', humidity: 45, windSpeed: 12 };

  const handleAskAI = async () => {
    setLoadingAi(true);
    const insight = await generateFarmingInsights(sensorData, weather as any, language);
    setAiInsight(insight);
    setLoadingAi(false);
  };

  // Check device status
  const isFanOn = devices.find(d => d.type === 'fan')?.isOn;
  const isHumidifierOn = devices.find(d => d.type === 'humidifier')?.isOn;
  const isPumpOn = devices.find(d => d.type === 'pump')?.isOn;
  const isLightOn = devices.find(d => d.type === 'light')?.isOn;

  // Mock History Data for Chart
  const chartData = [
    { time: '08:00', temp: 22, hum: 60 },
    { time: '10:00', temp: 24, hum: 55 },
    { time: '12:00', temp: 28, hum: 45 },
    { time: '14:00', temp: 29, hum: 40 },
    { time: '16:00', temp: 27, hum: 48 },
    { time: '18:00', temp: 25, hum: 55 },
  ];

  return (
    <div className="space-y-8 pb-20">
      {/* Welcome Banner - Glassmorphism */}
      <div className="relative overflow-hidden rounded-3xl p-8 shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-800 dark:to-teal-900"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 text-white flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
                <h2 className="text-3xl md:text-4xl font-extrabold mb-2 tracking-tight">{t('welcome')}, {user?.name.split(' ')[0]}!</h2>
                <p className="text-emerald-100 text-lg">Your greenhouse is performing well today. <span className="font-bold bg-white/20 px-3 py-1 rounded-full text-sm ml-2 backdrop-blur-md">Optimal</span></p>
            </div>
            <div className="hidden md:block">
                <div className="flex gap-4">
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-center min-w-[100px]">
                        <p className="text-emerald-200 text-xs uppercase font-bold tracking-wider">Outside</p>
                        <p className="text-2xl font-bold">{weather.temp}°C</p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-center min-w-[100px]">
                        <p className="text-emerald-200 text-xs uppercase font-bold tracking-wider">Wind</p>
                        <p className="text-2xl font-bold">{weather.windSpeed} <span className="text-sm font-normal">km/h</span></p>
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* Sensor Grid - 3D Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title={t('temp')} 
          value={`${sensorData.temperature}°C`} 
          icon={Thermometer} 
          color="text-rose-500" 
          gradient="from-rose-500 to-orange-500"
          bg="bg-rose-50 dark:bg-rose-900/10"
          trend="up"
          isActive={isFanOn}
          activeLabel="Fan On"
        />
        <StatCard 
          title={t('humidity')} 
          value={`${sensorData.humidity}%`} 
          icon={CloudFog} 
          color="text-cyan-500" 
          gradient="from-cyan-500 to-blue-500"
          bg="bg-cyan-50 dark:bg-cyan-900/10"
          trend="down"
          isActive={isHumidifierOn}
          activeLabel="Humidifier On"
        />
        <StatCard 
          title={t('soil')} 
          value={`${sensorData.soilMoisture}%`} 
          icon={Archive} 
          color="text-emerald-600" 
          gradient="from-emerald-500 to-green-600"
          bg="bg-emerald-50 dark:bg-emerald-900/10"
          isActive={isPumpOn}
          activeLabel="Pump On"
        />
        <StatCard 
          title={t('light')} 
          value={`${sensorData.lightIntensity} lx`} 
          icon={Sun} 
          color="text-amber-500" 
          gradient="from-amber-400 to-yellow-500"
          bg="bg-amber-50 dark:bg-amber-900/10"
          isActive={isLightOn}
          activeLabel="Lights On"
        />
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Charts Section */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-8 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-bold text-xl dark:text-white flex items-center gap-2">
                <span className="w-1 h-6 bg-emerald-500 rounded-full"></span>
                {t('analytics')}
            </h3>
            <select className="bg-gray-100 dark:bg-slate-800 border-none rounded-xl text-sm px-4 py-2 outline-none dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors cursor-pointer">
              <option>Last 24 Hours</option>
              <option>Last Week</option>
            </select>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorHum" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#334155' : '#f1f5f9'} />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ 
                      borderRadius: '16px', 
                      border: 'none', 
                      backgroundColor: theme === 'dark' ? '#1e293b' : '#fff',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                      color: theme === 'dark' ? '#fff' : '#000',
                      padding: '12px'
                  }}
                />
                <Area type="monotone" dataKey="temp" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorTemp)" />
                <Area type="monotone" dataKey="hum" stroke="#0ea5e9" strokeWidth={3} fillOpacity={1} fill="url(#colorHum)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: AI & Weather */}
        <div className="space-y-8">
          
          {/* AI Assistant Card - 3D Gradient Style */}
          <div className="relative rounded-3xl p-6 overflow-hidden card-3d group">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600 to-indigo-600"></div>
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700"></div>
            
            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4 text-white">
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                        <BrainCircuit size={24} />
                    </div>
                    <h3 className="font-bold text-lg">{t('aiAssistant')}</h3>
                </div>
                
                {aiInsight ? (
                <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl text-sm text-indigo-50 shadow-inner animate-in fade-in slide-in-from-bottom-2">
                    {aiInsight}
                    <button onClick={() => setAiInsight('')} className="block mt-3 text-xs text-white font-bold uppercase tracking-wider hover:opacity-80 transition-opacity">Clear</button>
                </div>
                ) : (
                <p className="text-indigo-100 text-sm mb-6 leading-relaxed">
                    Analyze current sensor data with advanced AI to get instant, actionable farming advice tailored to your crops.
                </p>
                )}

                {!aiInsight && (
                <button 
                    onClick={handleAskAI}
                    disabled={loadingAi}
                    className="w-full flex items-center justify-center gap-2 bg-white text-indigo-600 hover:bg-indigo-50 py-3 rounded-xl text-sm font-bold transition-all shadow-lg transform hover:scale-[1.02]"
                >
                    {loadingAi ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />}
                    {loadingAi ? t('generating') : t('askAi')}
                </button>
                )}
            </div>
          </div>

          {/* Weather Widget */}
          <div className="glass-panel rounded-3xl p-6 shadow-sm">
            <h3 className="font-bold mb-4 dark:text-white flex items-center gap-2">
                <Sun size={20} className="text-amber-500" />
                {t('weather')}
            </h3>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-4xl font-extrabold text-gray-800 dark:text-white">28°</span>
                <p className="text-gray-500 dark:text-gray-400 font-medium">Sunny • West Champaran</p>
              </div>
              <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center animate-pulse-slow">
                  <Sun className="text-amber-500 w-10 h-10" />
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 bg-blue-50 dark:bg-slate-700/50 p-3 rounded-xl">
                <CloudRain size={18} className="text-blue-500" />
                <span className="font-medium">10% Rain</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-xl">
                <Wind size={18} className="text-slate-500" />
                <span className="font-medium">12 km/h</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color, gradient, bg, trend, isActive, activeLabel }: any) => (
  <div className={`relative bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 transition-all duration-300 flex flex-col justify-between h-40 card-3d group overflow-hidden ${isActive ? 'ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-slate-900' : ''}`}>
    
    {/* Background Gradient Blob */}
    <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full bg-gradient-to-br ${gradient} opacity-10 blur-xl group-hover:opacity-20 transition-opacity`}></div>

    <div className="flex justify-between items-start z-10 relative">
      <div>
        <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</p>
        <h3 className="text-3xl font-extrabold text-gray-800 dark:text-white mt-2">{value}</h3>
      </div>
      <div className={`p-3 rounded-2xl ${bg} shadow-sm group-hover:scale-110 transition-transform duration-300`}>
        <Icon className={color} size={24} />
      </div>
    </div>
    
    <div className="flex justify-between items-end mt-2 z-10 relative">
      {trend ? (
        <div className={`flex items-center gap-1 text-sm font-bold ${trend === 'up' ? 'text-emerald-500' : 'text-amber-500'} bg-gray-50 dark:bg-slate-900/50 px-2 py-1 rounded-lg`}>
          {trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
          <span>2%</span>
        </div>
      ) : (
        <span></span>
      )}

      {isActive && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-100 dark:bg-emerald-900/30 rounded-full border border-emerald-200 dark:border-emerald-800/50">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">
            {activeLabel || 'On'}
          </span>
        </div>
      )}
    </div>
  </div>
);

export default Dashboard;
