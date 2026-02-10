
import React, { createContext, useContext, useState, useEffect, PropsWithChildren } from 'react';
import { User, Language, SensorData, DeviceState, Alert, TranslationKey, UserRole, ToastNotification, AppContextType } from '../types';
import { TRANSLATIONS, INITIAL_DEVICES } from '../constants';
import { auth, db } from '../services/firebase';
import { 
  ref, 
  onValue, 
  set, 
  update, 
  get 
} from 'firebase/database';

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_SENSOR_DATA: SensorData = {
  temperature: 24,
  humidity: 65,
  soilMoisture: 45,
  lightIntensity: 800,
  tankLevel: 75,
  timestamp: new Date().toISOString()
};

export const AppProvider = ({ children }: PropsWithChildren<{}>) => {
  const [user, setUser] = useState<User | null>(null);
  
  // Initialize language from localStorage
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('agri_language');
      if (saved && Object.values(Language).includes(saved as Language)) {
        return saved as Language;
      }
    }
    return Language.EN;
  });

  // Initialize theme from localStorage
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('agri_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light';
  });

  const [sensorData, setSensorData] = useState<SensorData>(INITIAL_SENSOR_DATA);
  const [devices, setDevices] = useState<DeviceState[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Chat State
  const [currentChatUserId, setCurrentChatUserId] = useState<string | null>(null);

  // Persist language
  useEffect(() => {
    localStorage.setItem('agri_language', language);
  }, [language]);

  // Persist theme
  useEffect(() => {
    localStorage.setItem('agri_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // --- FIREBASE CONNECTION STATUS ---
  useEffect(() => {
    const connectedRef = ref(db, ".info/connected");
    const unsubscribe = onValue(connectedRef, (snap) => {
      setIsConnected(!!snap.val());
    });
    return () => unsubscribe();
  }, []);

  // --- FIREBASE AUTHENTICATION ---
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        const userRef = ref(db, `users/${firebaseUser.uid}`);
        const unsubscribeUser = onValue(userRef, (snapshot) => {
            if (snapshot.exists()) {
              const userData = snapshot.val();
              setUser({ 
                  ...userData, 
                  id: firebaseUser.uid, 
                  email: firebaseUser.email || undefined, 
                  phoneNumber: firebaseUser.phoneNumber || undefined,
                  // Prioritize DB photoURL as it supports Base64, fallback to Auth photoURL
                  photoURL: userData.photoURL || firebaseUser.photoURL || undefined
              });
            } else {
              if (firebaseUser.email) {
                  const newUser = { 
                    id: firebaseUser.uid, 
                    name: firebaseUser.displayName || 'User', 
                    email: firebaseUser.email,
                    role: UserRole.FARMER, // Default fallback
                    location: 'My Location',
                    photoURL: firebaseUser.photoURL || undefined
                  };
                  if (isConnected) set(userRef, newUser);
              } 
              else if (firebaseUser.phoneNumber && firebaseUser.displayName) {
                 const newUser = {
                    id: firebaseUser.uid,
                    name: firebaseUser.displayName,
                    phoneNumber: firebaseUser.phoneNumber,
                    role: UserRole.FARMER, // Default fallback
                    location: 'My Location',
                    photoURL: firebaseUser.photoURL || undefined
                 };
                 if(isConnected) set(userRef, newUser);
              }
            }
        });
        return () => unsubscribeUser();
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe(); 
  }, [isConnected]);

  // --- FIREBASE REALTIME DB LISTENERS ---
  useEffect(() => {
    const devicesRef = ref(db, 'devices');
    const unsubscribeDevices = onValue(devicesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        let deviceList = Array.isArray(data) ? data : Object.values(data);
        
        // Auto-Migration: Replace legacy 'Heater' with 'Humidifier'
        let hasChanges = false;
        const updatedList = deviceList.map((d: any) => {
            if (d.type === 'heater' || d.name === 'Heater' || d.name.toLowerCase().includes('heater')) {
                hasChanges = true;
                return { 
                    id: d.id, 
                    name: 'Humidifier', 
                    type: 'humidifier', 
                    isOn: d.isOn, 
                    mode: d.mode, 
                    lastActive: d.lastActive, 
                    value: 65, 
                    unit: '%' 
                };
            }
            return d;
        });

        if (hasChanges) {
            set(devicesRef, updatedList);
        } else {
            setDevices(updatedList as DeviceState[]);
        }
      } else {
        set(devicesRef, INITIAL_DEVICES);
        setDevices(INITIAL_DEVICES);
      }
    });

    const sensorsRef = ref(db, 'sensors');
    const unsubscribeSensors = onValue(sensorsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setSensorData(data);
      }
    });

    return () => {
      unsubscribeDevices();
      unsubscribeSensors();
    };
  }, []);

  // --- VIRTUAL HARDWARE SIMULATOR & AUTOMATION ---
  useEffect(() => {
    const interval = setInterval(() => {
      if (!sensorData || devices.length === 0) return;

      // 1. PHYSICS ENGINE: Calculate new sensor values based on active devices
      let newTemp = sensorData.temperature;
      let newHum = sensorData.humidity;
      let newSoil = sensorData.soilMoisture;
      let newLight = sensorData.lightIntensity;
      let newTank = sensorData.tankLevel;

      // Check device states
      const fan = devices.find(d => d.type === 'fan');
      const pump = devices.find(d => d.type === 'pump');
      const light = devices.find(d => d.type === 'light');
      const humidifier = devices.find(d => d.type === 'humidifier');

      // Apply Physics
      if (fan?.isOn) newTemp -= 0.2; 
      else newTemp += 0.1; // Natural heating

      if (humidifier?.isOn) newHum += 2;
      else newHum -= 0.5; // Natural drying

      if (pump?.isOn) newSoil += 3;
      else newSoil -= 0.2; // Natural drying

      if (light?.isOn) newLight = Math.min(newLight + 100, 1500);
      else newLight = Math.max(0, newLight - 50);

      // Random noise and Bounds clamping
      newTemp = Math.max(10, Math.min(45, newTemp + (Math.random() * 0.2 - 0.1)));
      newHum = Math.max(20, Math.min(100, newHum + (Math.random() * 2 - 1)));
      newSoil = Math.max(0, Math.min(100, newSoil + (Math.random() * 1 - 0.5)));
      newTank = Math.max(0, newTank - 0.05); // Slow leak/usage

      const updatedSensorData = {
        temperature: parseFloat(newTemp.toFixed(1)),
        humidity: Math.floor(newHum),
        soilMoisture: Math.floor(newSoil),
        lightIntensity: Math.floor(newLight),
        tankLevel: parseFloat(newTank.toFixed(1)),
        timestamp: new Date().toISOString()
      };

      // Push simulated physics to DB
      update(ref(db, 'sensors'), updatedSensorData).catch(console.error);

      // 2. AUTOMATION LOGIC (Firmware)
      devices.forEach((device, index) => {
          if (device.mode === 'auto') {
              let shouldBeOn = device.isOn;
              
              if (device.type === 'fan') {
                  if (updatedSensorData.temperature > 30) shouldBeOn = true;
                  if (updatedSensorData.temperature < 25) shouldBeOn = false;
              }
              else if (device.type === 'pump') {
                  if (updatedSensorData.soilMoisture < 30) shouldBeOn = true;
                  if (updatedSensorData.soilMoisture > 60) shouldBeOn = false;
              }
              else if (device.type === 'humidifier') {
                  const target = device.value || 60;
                  if (updatedSensorData.humidity < target - 5) shouldBeOn = true;
                  if (updatedSensorData.humidity > target + 5) shouldBeOn = false;
              }
              else if (device.type === 'light') {
                  if (updatedSensorData.lightIntensity < 400) shouldBeOn = true;
                  if (updatedSensorData.lightIntensity > 1000) shouldBeOn = false;
              }

              if (shouldBeOn !== device.isOn) {
                  update(ref(db, `devices/${index}`), { 
                      isOn: shouldBeOn,
                      lastActive: shouldBeOn ? 'Auto-started' : device.lastActive
                  });
              }
          }
      });

      // 3. INTELLIGENT ALERT MANAGEMENT (No Duplicates + Auto-Resolve)
      setAlerts(currentAlerts => {
          let updatedAlerts = [...currentAlerts];
          let changes = false;

          // --- HIGH TEMPERATURE CHECK ---
          const HIGH_TEMP_THRESHOLD = 35;
          const tempAlertId = 'alert-high-temp';
          const existingTempAlertIndex = updatedAlerts.findIndex(a => a.id === tempAlertId);

          if (updatedSensorData.temperature > HIGH_TEMP_THRESHOLD) {
              const msg = `Critical Temp (${updatedSensorData.temperature}°C)!`;
              if (existingTempAlertIndex === -1) {
                  // Create new alert if it doesn't exist
                  updatedAlerts.unshift({
                      id: tempAlertId,
                      type: 'critical',
                      message: msg,
                      timestamp: new Date().toISOString(),
                      read: false,
                      deviceId: fan?.id
                  });
                  changes = true;
              } else {
                  // Update existing alert message if value changed
                  if (updatedAlerts[existingTempAlertIndex].message !== msg) {
                      updatedAlerts[existingTempAlertIndex] = {
                          ...updatedAlerts[existingTempAlertIndex],
                          message: msg,
                          timestamp: new Date().toISOString()
                      };
                      changes = true;
                  }
              }
          } else {
              // Auto-Resolve: Remove alert if temperature is normal
              if (existingTempAlertIndex !== -1) {
                  updatedAlerts.splice(existingTempAlertIndex, 1);
                  changes = true;
              }
          }

          // --- LOW TANK LEVEL CHECK ---
          const LOW_TANK_THRESHOLD = 10;
          const tankAlertId = 'alert-low-tank';
          const existingTankAlertIndex = updatedAlerts.findIndex(a => a.id === tankAlertId);

          if (updatedSensorData.tankLevel < LOW_TANK_THRESHOLD) {
              const msg = `Water Tank Critical (${updatedSensorData.tankLevel.toFixed(1)}%)`;
              if (existingTankAlertIndex === -1) {
                  updatedAlerts.unshift({
                      id: tankAlertId,
                      type: 'warning',
                      message: msg,
                      timestamp: new Date().toISOString(),
                      read: false
                  });
                  changes = true;
              } else {
                   if (updatedAlerts[existingTankAlertIndex].message !== msg) {
                      updatedAlerts[existingTankAlertIndex] = {
                          ...updatedAlerts[existingTankAlertIndex],
                          message: msg
                      };
                      changes = true;
                   }
              }
          } else {
               if (existingTankAlertIndex !== -1) {
                  updatedAlerts.splice(existingTankAlertIndex, 1);
                  changes = true;
              }
          }

          return changes ? updatedAlerts : currentAlerts;
      });

    }, 3000); // Run every 3 seconds

    return () => clearInterval(interval);
  }, [sensorData, devices]);


  // --- AUTH ACTIONS ---
  const login = async (email: string, password?: string) => {
    try {
      if (password) {
        await auth.signInWithEmailAndPassword(email, password);
        addToast('Login successful', 'success');
        return { success: true };
      } else {
        return { success: false, error: 'Password required' };
      }
    } catch (error: any) {
      console.error("Login error", error);
      let msg = 'Login failed';
      if (error.code === 'auth/user-not-found') msg = 'User not found';
      else if (error.code === 'auth/wrong-password') msg = 'Wrong password';
      else if (error.code === 'auth/invalid-credential') msg = 'Wrong email or password';
      return { success: false, error: msg };
    }
  };

  const signup = async (email: string, password: string, name: string, role: UserRole) => {
    try {
      const userCredential = await auth.createUserWithEmailAndPassword(email, password);
      const uid = userCredential.user?.uid;
      
      if (userCredential.user) {
        userCredential.user.sendEmailVerification().catch(console.error);
        await userCredential.user.updateProfile({ displayName: name });
        if (uid) {
            await set(ref(db, `users/${uid}`), {
                id: uid, 
                name, 
                email, 
                role, 
                location: role === UserRole.FARMER ? 'My Farm' : 'My Location'
            });
        }
      }
      addToast('Account created successfully', 'success');
      return true;
    } catch (error: any) {
      let msg = 'Signup failed';
      if (error.code === 'auth/email-already-in-use') msg = 'Email already in use';
      addToast(msg, 'error');
      return false;
    }
  };

  const logout = async () => {
    try {
      await auth.signOut();
      setUser(null);
      setCurrentChatUserId(null);
      addToast('Logged out', 'info');
    } catch (error) { console.error(error); }
  };

  const resetPassword = async (email: string) => {
    try {
        await auth.sendPasswordResetEmail(email);
        addToast(t('resetEmailSent'), 'success');
        return true;
    } catch (error: any) {
        addToast('Failed to send reset email', 'error');
        return false;
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    try {
      if (data.name && data.name !== currentUser.displayName) {
          await currentUser.updateProfile({ displayName: data.name });
      }

      const userRef = ref(db, `users/${currentUser.uid}`);
      const snapshot = await get(userRef);
      
      const cleanData = Object.fromEntries(
        Object.entries(data).filter(([_, v]) => v !== undefined)
      );

      if (snapshot.exists()) {
          await update(userRef, cleanData);
      } else {
          await set(userRef, { 
              id: currentUser.uid, 
              role: UserRole.FARMER, // Fallback if re-creating
              ...cleanData
          });
      }
      addToast(t('profileUpdated'), 'success');
    } catch (error) {
      console.error("Update Profile Error:", error);
      addToast(t('updateError'), 'error');
    }
  };

  // --- UTILS ---
  const t = (key: TranslationKey): string => TRANSLATIONS[language][key] || key;
  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  
  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 3000);
  };
  const removeToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));
  const deleteAlert = (id: string) => setAlerts(prev => prev.filter(a => a.id !== id));
  const markAllRead = () => setAlerts(prev => prev.map(a => ({...a, read: true})));

  const openChat = (userId: string) => {
    setCurrentChatUserId(userId);
    // You might want to trigger a navigation to the 'messages' tab here,
    // which is handled in App.tsx by watching currentChatUserId or via activeTab
  };

  const closeChat = () => {
    setCurrentChatUserId(null);
  };

  // --- DEVICE CONTROLS ---
  const toggleDevice = async (id: string) => {
    const deviceIndex = devices.findIndex(d => d.id === id);
    if (deviceIndex === -1) return;
    const device = devices[deviceIndex];
    try {
      await update(ref(db, `devices/${deviceIndex}`), { 
        isOn: !device.isOn,
        lastActive: !device.isOn ? 'Manual Override' : device.lastActive 
      });
      // addToast(`${device.name} turned ${!device.isOn ? 'ON' : 'OFF'}`, 'success');
    } catch (error) { addToast('Failed to switch device', 'error'); }
  };

  const setMode = async (id: string, mode: 'auto' | 'manual') => {
    const deviceIndex = devices.findIndex(d => d.id === id);
    if (deviceIndex === -1) return;
    try {
      await update(ref(db, `devices/${deviceIndex}`), { mode });
      addToast(`Mode set to ${mode}`, 'info');
    } catch (error) { addToast('Failed to change mode', 'error'); }
  };

  const updateDeviceValue = async (id: string, value: number) => {
    const deviceIndex = devices.findIndex(d => d.id === id);
    if (deviceIndex === -1) return;
    try {
      await update(ref(db, `devices/${deviceIndex}`), { value });
    } catch (error) { console.error(error); }
  };

  return (
    <AppContext.Provider value={{
      user, login, signup, logout, resetPassword,
      language, setLanguage, theme, toggleTheme, t, 
      sensorData, devices, toggleDevice, alerts, setMode, updateDeviceValue,
      toasts, removeToast, addToast, isConnected, authLoading, updateProfile,
      deleteAlert, markAllRead, openChat, closeChat, currentChatUserId
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
