
import React, { useState } from 'react';
import { ArrowRight, Sprout, Wifi, ShieldCheck, BarChart3, Globe, CheckCircle2, Moon, Sun, Menu, X, Check, Phone, Mail, User, Facebook, Twitter, Instagram, Linkedin, Leaf, Thermometer, Droplets, MapPin, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Language } from '../types';

interface LandingPageProps {
  onGetStarted: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const { user, theme, toggleTheme, language, setLanguage, t } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  };

  const handleLanguageSelect = (lang: Language) => {
    setLanguage(lang);
    setIsLangMenuOpen(false);
  };

  const teamMembers = [
    { name: 'Md. Waquar Shahid', role: 'Mentor', designation: 'Guidance' },
    { name: 'Ayush Kumar', role: 'SmartGrow Team', designation: 'B-Tech Student' },
    { name: 'Aniket Sinha', role: 'SmartGrow Team', image: 'https://images.unsplash.com/photo-1600486913747-55e5f7137f69?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60', designation: 'B-Tech Student' },
    { name: 'Stuti Priya', role: 'SmartGrow Team', designation: 'B-Tech Student' },
    { name: 'Chiranjivi Kumar', role: 'SmartGrow Team', designation: 'B-Tech Student' },
    { name: 'Rishabh Gupta', role: 'SmartGrow Team', designation: 'B-Tech Student' },
    { name: 'Khushi Kumari', role: 'SmartGrow Team', designation: 'B-Tech Student' },
    { name: 'Rahul Saini', role: 'SmartGrow Team', designation: 'B-Tech Student' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-dark-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 font-sans selection:bg-emerald-500 selection:text-white">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white/70 dark:bg-dark-950/70 backdrop-blur-xl z-50 border-b border-gray-200/50 dark:border-white/5">
        <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => window.scrollTo(0,0)}>
            <div className="w-10 h-10 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Sprout className="text-white" size={24} />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300">SmartGrow</span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollToSection('features')} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">{t('features' as any)}</button>
            <button onClick={() => scrollToSection('about')} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">{t('about' as any)}</button>
            <button onClick={() => scrollToSection('team')} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">{t('ourTeam' as any)}</button>
            <button onClick={() => scrollToSection('contact')} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">{t('contactUs' as any)}</button>
            
            <div className="h-6 w-px bg-gray-200 dark:bg-slate-800"></div>

            <div className="flex items-center gap-3">
                <button onClick={toggleTheme} className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-all">
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>

                <div className="relative">
                <button 
                    onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                    className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                >
                    <Globe size={20} />
                </button>
                {isLangMenuOpen && (
                    <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsLangMenuOpen(false)} />
                    <div className="absolute right-0 mt-4 w-40 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-xl z-50 py-2 animate-in fade-in zoom-in-95 duration-200">
                        {Object.values(Language).map((lang) => (
                        <button key={lang} onClick={() => handleLanguageSelect(lang)} className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors ${language === lang ? 'text-emerald-600 font-bold' : 'text-slate-600 dark:text-slate-400'}`}>
                            <span className="uppercase tracking-wider">{lang}</span>
                            {language === lang && <Check size={16} />}
                        </button>
                        ))}
                    </div>
                    </>
                )}
                </div>
            </div>

            <button onClick={onGetStarted} className="px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-sm font-bold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
              {user ? t('dashboard' as any) : t('login' as any)}
            </button>
          </div>

          <button className="md:hidden p-2 text-slate-600 dark:text-slate-300" onClick={() => setIsMobileMenuOpen(true)}>
            <Menu size={24} />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Animated Background Mesh */}
        <div className="absolute inset-0 mesh-bg opacity-60 dark:opacity-20 pointer-events-none"></div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-emerald-400/30 to-teal-300/30 rounded-full blur-[100px] -z-10 animate-pulse-slow"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-blue-400/30 to-purple-300/30 rounded-full blur-[100px] -z-10 animate-float"></div>

        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center relative z-10">
          <div className="space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-sm font-bold tracking-wide animate-in slide-in-from-bottom-4 duration-700">
                <Leaf size={14} /> SMART FARMING REVOLUTION
            </div>
            <h1 className="text-5xl lg:text-7xl font-extrabold leading-tight tracking-tight dark:text-white">
              Monitor Your Farm <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
                Without Limits
              </span>
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-lg mx-auto lg:mx-0 leading-relaxed">
              Empower your agriculture with real-time IoT monitoring, AI-driven insights, and remote device control. The future of farming is here.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button onClick={onGetStarted} className="group flex items-center justify-center gap-2 px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all transform hover:scale-105 shadow-xl shadow-emerald-600/30">
                {user ? t('dashboard' as any) : t('getStarted' as any)} 
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button onClick={() => scrollToSection('about')} className="px-8 py-4 bg-white dark:bg-white/10 text-slate-700 dark:text-white rounded-2xl font-bold border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/20 transition-all">
                Learn More
              </button>
            </div>
          </div>
          
          <div className="relative group perspective-1000">
            <div className="absolute inset-0 bg-emerald-500 blur-[80px] opacity-20 rounded-full group-hover:opacity-30 transition-opacity"></div>
            <img 
              src="https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=80&w=2000&auto=format&fit=crop" 
              alt="Smart Greenhouse Dashboard" 
              className="relative rounded-3xl shadow-2xl border-8 border-white/50 dark:border-white/10 transform rotate-y-6 rotate-x-6 hover:rotate-0 transition-transform duration-700 ease-out object-cover h-[500px] w-full"
            />
            
            {/* Floating Glass Cards */}
            <div className="absolute -left-8 top-20 p-4 glass-panel rounded-2xl shadow-xl animate-float">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-rose-100 rounded-lg"><Thermometer size={20} className="text-rose-500" /></div>
                    <div>
                        <p className="text-xs font-bold text-gray-500 uppercase">Temp</p>
                        <p className="text-lg font-bold text-gray-800">24.5°C</p>
                    </div>
                </div>
            </div>
            <div className="absolute -right-8 bottom-20 p-4 glass-panel rounded-2xl shadow-xl animate-float" style={{animationDelay: '1s'}}>
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg"><Droplets size={20} className="text-blue-500" /></div>
                    <div>
                        <p className="text-xs font-bold text-gray-500 uppercase">Humidity</p>
                        <p className="text-lg font-bold text-gray-800">65%</p>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div id="features" className="py-24 bg-white dark:bg-dark-950 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-emerald-600 font-bold tracking-wider uppercase text-sm mb-2 block">Key Features</span>
            <h2 className="text-4xl font-extrabold mb-4 dark:text-white">Everything You Need to Grow</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">Advanced tools simplified for the modern farmer.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard icon={Wifi} title="IoT Monitoring" desc="Connect sensors wirelessly and view real-time environmental data instantly." color="text-blue-500" />
            <FeatureCard icon={BarChart3} title="Deep Analytics" desc="Visual charts and trends to help you make data-driven decisions." color="text-purple-500" />
            <FeatureCard icon={ShieldCheck} title="Role Security" desc="Secure access control for farmers, admins, and buyers." color="text-emerald-500" />
            <FeatureCard icon={Globe} title="Multi-Language" desc="Access the platform in English, Hindi, and Bhojpuri natively." color="text-amber-500" />
          </div>
        </div>
      </div>

      {/* About Section */}
      <div id="about" className="py-24 bg-gray-50 dark:bg-slate-900/50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-[80px] -z-10"></div>
        <div className="max-w-7xl mx-auto px-6">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
                <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-3xl transform rotate-3 scale-105 opacity-20 blur-lg"></div>
                    <img 
                        src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=2000&auto=format&fit=crop" 
                        alt="Smart Farming" 
                        className="relative rounded-3xl shadow-2xl object-cover h-[500px] w-full card-3d border border-white/20"
                    />
                    <div className="absolute bottom-8 left-8 right-8 glass-panel p-6 rounded-2xl shadow-lg border border-white/40 dark:border-white/10">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/50 rounded-full text-emerald-600 dark:text-emerald-400">
                                <Leaf size={24} />
                            </div>
                            <div>
                                <p className="font-bold text-gray-900 dark:text-white">Sustainable Future</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Reducing water waste by 40%</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="space-y-8">
                    <div>
                        <span className="text-emerald-600 font-bold tracking-wider uppercase text-sm mb-2 block">{t('about' as any)}</span>
                        <h2 className="text-4xl font-extrabold mb-6 dark:text-white leading-tight">Empowering Farmers with <br/><span className="text-emerald-600">Smart Technology</span></h2>
                        <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                            SmartGrow is a pioneering project developed by students from <strong>{t('collegeName' as any)}</strong>. Our mission is to bridge the gap between traditional agriculture and modern IoT technology.
                        </p>
                    </div>
                    
                    <div className="space-y-4">
                        {[
                            "Real-time sensor data visualization",
                            "Automated irrigation and climate control",
                            "AI-powered disease prediction and crop advice",
                            "Direct farmer-to-buyer marketplace"
                        ].map((item, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                                    <Check size={14} strokeWidth={3} />
                                </div>
                                <span className="text-slate-700 dark:text-slate-200 font-medium">{item}</span>
                            </div>
                        ))}
                    </div>

                    <button onClick={onGetStarted} className="px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all">
                        Join the Revolution
                    </button>
                </div>
            </div>
        </div>
      </div>

      {/* Team Section */}
      <div id="team" className="py-24 bg-white dark:bg-dark-950 relative">
        <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-extrabold mb-4 dark:text-white">{t('ourTeam' as any)}</h2>
              <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">{t('meetTeam' as any)}</p>
              <div className="inline-block mt-4 px-4 py-1 bg-gray-50 dark:bg-slate-800 rounded-full border border-gray-200 dark:border-gray-700 text-sm font-semibold text-emerald-600">{t('collegeName' as any)}</div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {teamMembers.map((member, index) => (
                <div key={index} className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-slate-700 text-center group card-3d">
                   <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/30 dark:to-teal-900/30 flex items-center justify-center transform group-hover:rotate-6 transition-transform shadow-inner">
                      {member.image ? (
                        <img src={member.image} alt={member.name} className="w-full h-full object-cover rounded-2xl" />
                      ) : (
                        <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{member.name.charAt(0)}</span>
                      )}
                   </div>
                   <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{member.name}</h3>
                   <p className="text-emerald-600 dark:text-emerald-400 text-sm font-medium mb-1">{member.role}</p>
                   <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">{member.designation}</p>
                </div>
              ))}
            </div>
        </div>
      </div>

      {/* Contact Section */}
      <div id="contact" className="py-24 bg-slate-900 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
          <div className="max-w-7xl mx-auto px-6 relative z-10">
              <div className="text-center mb-16">
                  <h2 className="text-3xl font-extrabold mb-4">{t('contactUs' as any)}</h2>
                  <p className="text-slate-400 max-w-2xl mx-auto">{t('needHelp' as any)} Reach out to us for technical support or general inquiries.</p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                  <div className="bg-white/5 backdrop-blur-lg p-8 rounded-3xl border border-white/10 hover:bg-white/10 transition-colors text-center group">
                      <div className="w-14 h-14 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform text-emerald-400">
                          <Phone size={28} />
                      </div>
                      <h3 className="text-xl font-bold mb-2">{t('callSupport' as any)}</h3>
                      <p className="text-slate-400 mb-4">Mon-Fri from 9am to 6pm</p>
                      <a href="tel:+917970717003" className="text-emerald-400 font-bold hover:underline">+91 79707 17003</a>
                  </div>

                  <div className="bg-white/5 backdrop-blur-lg p-8 rounded-3xl border border-white/10 hover:bg-white/10 transition-colors text-center group">
                      <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform text-blue-400">
                          <Mail size={28} />
                      </div>
                      <h3 className="text-xl font-bold mb-2">{t('emailSupport' as any)}</h3>
                      <p className="text-slate-400 mb-4">We'll get back to you within 24h</p>
                      <a href="mailto:ayushbar7970@gmail.com" className="text-blue-400 font-bold hover:underline">ayushbar7970@gmail.com</a>
                  </div>

                  <div className="bg-white/5 backdrop-blur-lg p-8 rounded-3xl border border-white/10 hover:bg-white/10 transition-colors text-center group">
                      <div className="w-14 h-14 bg-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform text-purple-400">
                          <MapPin size={28} />
                      </div>
                      <h3 className="text-xl font-bold mb-2">{t('location' as any)}</h3>
                      <p className="text-slate-400 mb-4">{t('collegeName' as any)}</p>
                      <a 
                        href="https://www.google.com/maps/search/?api=1&query=Government+Engineering+College+West+Champaran" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-purple-400 font-bold hover:underline"
                      >
                        View on Map
                      </a>
                  </div>
              </div>
          </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-950 text-white py-12 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-900/50">
                    <Sprout className="text-white" size={24} />
                </div>
                <div>
                    <span className="text-2xl font-bold tracking-tight block leading-none">SmartGrow</span>
                    <span className="text-xs text-slate-500 font-medium">IoT Agriculture Platform</span>
                </div>
            </div>
            
            <div className="flex gap-6">
              <SocialLink icon={Facebook} href="https://www.facebook.com/share/16uTNamMXJ/" />
              <SocialLink icon={Twitter} href="https://x.com/Barnwal_Ayu" />
              <SocialLink icon={Instagram} href="https://www.instagram.com/_itx._.ayu_?igsh=NzEzdHRhdnd6MHk2" />
              <SocialLink icon={Linkedin} href="https://www.linkedin.com/in/ayuinque" />
            </div>

            <p className="text-slate-500 text-sm font-medium text-center md:text-right">
                &copy; {new Date().getFullYear()} SmartGrow. <br className="hidden md:block"/>Built for the future of farming.
            </p>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, desc, color }: any) => (
  <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-slate-700 card-3d group">
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-gray-50 dark:bg-slate-700 group-hover:scale-110 transition-transform duration-300 ${color.replace('text-', 'bg-').replace('500', '100')} dark:bg-opacity-20`}>
      <Icon className={color} size={28} />
    </div>
    <h3 className="text-xl font-bold mb-3 dark:text-white group-hover:text-emerald-600 transition-colors">{title}</h3>
    <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
  </div>
);

const SocialLink = ({ icon: Icon, href }: any) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="p-3 bg-slate-900 rounded-full hover:bg-emerald-600 text-slate-400 hover:text-white transition-all hover:-translate-y-1 shadow-lg border border-slate-800">
        <Icon size={20} />
    </a>
);

export default LandingPage;
