
export enum Language {
  EN = 'en',
  HI = 'hi',
  BHO = 'bho'
}

export enum UserRole {
  FARMER = 'farmer',
  ADMIN = 'admin',
  BUYER = 'buyer'
}

export interface ProductListing {
  id: string;
  name: string;
  price: number;
  unit: string; // e.g., 'kg', 'quintal', 'piece'
  description?: string;
  available: boolean;
  image?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  read?: boolean;
}

export interface User {
  id: string;
  name: string;
  email?: string;
  phoneNumber?: string;
  photoURL?: string; // New field for profile picture
  role: UserRole;
  location: string;
  // Farmer Personal Details
  experience?: string;
  bio?: string;
  age?: string;
  crops?: string[]; // Legacy tags
  listings?: ProductListing[]; // Detailed shop items
}

export interface SensorData {
  temperature: number;
  humidity: number;
  soilMoisture: number;
  lightIntensity: number;
  tankLevel: number;
  timestamp: string;
}

export interface DeviceState {
  id: string;
  name: string;
  type: 'pump' | 'fan' | 'light' | 'humidifier';
  isOn: boolean;
  mode: 'auto' | 'manual';
  lastActive: string;
  value?: number;
  unit?: string;
}

export interface Alert {
  id: string;
  type: 'warning' | 'critical' | 'info';
  message: string;
  timestamp: string;
  read: boolean;
  deviceId?: string;
}

export interface WeatherData {
  temp: number;
  condition: 'Sunny' | 'Cloudy' | 'Rainy' | 'Stormy';
  humidity: number;
  windSpeed: number;
}

export interface ToastNotification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface CropData {
  id: string;
  name: string;
  idealTemp: { min: number; max: number };
  idealHumidity: { min: number; max: number };
  idealSoil: { min: number; max: number };
  idealLight: { min: number; max: number };
}

export type TranslationKey = 
  | 'dashboard' | 'controls' | 'settings' | 'alerts' | 'logout' | 'login'
  | 'welcome' | 'temp' | 'humidity' | 'soil' | 'light' | 'tank'
  | 'pump' | 'fan' | 'humidifier' | 'auto' | 'manual' | 'on' | 'off'
  | 'aiAssistant' | 'askAi' | 'generating' | 'adminPanel'
  | 'farmers' | 'devices' | 'status' | 'greenhouseLayout'
  | 'weather' | 'analytics' | 'support' | 'profile'
  | 'features' | 'about' | 'home' | 'getStarted'
  | 'phone' | 'sendOtp' | 'enterOtp' | 'verify' | 'loginWithPass' 
  | 'loginWithOtp' | 'otpSent' | 'invalidOtp' | 'resendOtp'
  | 'signUp' | 'createAccount' | 'fullName' | 'tagline' | 'sending'
  | 'location' | 'saveChanges' | 'profileUpdated' | 'updateError'
  | 'ourTeam' | 'meetTeam' | 'collegeName' | 'techSupport' 
  | 'needHelp' | 'callSupport' | 'emailSupport' | 'contactUs'
  | 'cropAnalysis' | 'selectCrop' | 'idealRange' | 'current' 
  | 'tooLow' | 'optimal' | 'tooHigh' | 'compareReadings'
  | 'forgotPassword' | 'resetPassword' | 'sendResetLink' 
  | 'backToLogin' | 'resetEmailSent' | 'enterEmailForReset'
  | 'predictions' | 'forecast' | 'riskAssessment' | 'actionPlan'
  | 'generatePrediction' | 'highRisk' | 'moderateRisk' | 'lowRisk'
  | 'predictedTrend' | 'next3Days' | 'past3Days'
  | 'verificationSent' | 'checkSpam' | 'finishSetup' | 'enterName' | 'completeProfile'
  | 'subject' | 'message' | 'submitTicket' | 'ticketSubmitted'
  | 'recentAlerts' | 'noAlerts' | 'markAllRead' | 'clearAll' | 'critical' | 'warning' | 'info' | 'fixIssue'
  | 'experience' | 'years' | 'bio' | 'age' | 'aboutMe'
  | 'community' | 'connect' | 'connected' | 'farmersCommunity' | 'searchFarmers'
  | 'marketplace' | 'selling' | 'contactSeller' | 'iAmFarmer' | 'iAmBuyer' | 'myCrops' | 'addCrop' | 'myShop' | 'manageCrops'
  | 'messages' | 'chatWith' | 'typeMessage' | 'price' | 'unit' | 'description' | 'addProduct' | 'noProducts' | 'available' | 'outOfStock' | 'buyers';

export interface AppContextType {
  user: User | null;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string, name: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  resetPassword: (email: string) => Promise<boolean>;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  t: (key: TranslationKey) => string;
  sensorData: SensorData;
  devices: DeviceState[];
  toggleDevice: (id: string) => void;
  alerts: Alert[];
  deleteAlert: (id: string) => void;
  markAllRead: () => void;
  setMode: (id: string, mode: 'auto' | 'manual') => void;
  updateDeviceValue: (id: string, value: number) => void;
  toasts: ToastNotification[];
  removeToast: (id: string) => void;
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
  isConnected: boolean;
  authLoading: boolean;
  updateProfile: (data: Partial<User>) => Promise<void>;
  openChat: (userId: string) => void;
  closeChat: () => void;
  currentChatUserId: string | null;
}
