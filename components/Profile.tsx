
import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Save, User as UserIcon, MapPin, Phone, Mail, Clock, Calendar, FileText, Camera, Loader2, Smartphone, CheckCircle } from 'lucide-react';
import { auth } from '../services/firebase';
import firebase from 'firebase/compat/app';
import { UserRole } from '../types';

const Profile: React.FC = () => {
  const { user, updateProfile, t, addToast } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [location, setLocation] = useState(user?.location || '');
  const [experience, setExperience] = useState(user?.experience || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [age, setAge] = useState(user?.age || '');
  const [loading, setLoading] = useState(false);
  const [photoURL, setPhotoURL] = useState(user?.photoURL || '');
  
  // Phone Linking States
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [linking, setLinking] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<firebase.auth.ConfirmationResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setLocation(user.location);
      setExperience(user.experience || '');
      setBio(user.bio || '');
      setAge(user.age || '');
      setPhotoURL(user.photoURL || '');
    }
  }, [user]);

  // Handle Image Selection and Conversion to Base64
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Limit file size to 500KB to prevent Realtime DB issues
      if (file.size > 500 * 1024) {
        addToast('Image size must be less than 500KB', 'error');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPhotoURL(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLinkPhone = async () => {
    if (!phone) {
        addToast('Please enter a phone number', 'error');
        return;
    }
    setLinking(true);

    try {
        if (!window.recaptchaVerifier) {
            window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container-profile', {
                'size': 'invisible'
            });
        }
        
        const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
        const confirmation = await auth.signInWithPhoneNumber(formattedPhone, window.recaptchaVerifier);
        setConfirmationResult(confirmation);
        setOtpSent(true);
        addToast('OTP sent successfully', 'success');
    } catch (error: any) {
        console.error("Link Phone Error:", error);
        addToast(error.message || 'Failed to send OTP', 'error');
        if (window.recaptchaVerifier) {
             window.recaptchaVerifier.clear();
             window.recaptchaVerifier = null;
        }
    } finally {
        setLinking(false);
    }
  };

  const handleVerifyOtp = async () => {
     if (!otp || !confirmationResult || !auth.currentUser) return;
     setLinking(true);

     try {
         // Create a credential from the code
         const credential = firebase.auth.PhoneAuthProvider.credential(confirmationResult.verificationId, otp);
         
         // Link this credential to the current user
         await auth.currentUser.linkWithCredential(credential);
         
         // Update the user profile in DB to reflect the new phone number
         await updateProfile({ phoneNumber: phone });
         
         addToast('Phone number linked successfully', 'success');
         setOtpSent(false);
         setOtp('');
     } catch (error: any) {
         console.error("Verify OTP Error:", error);
         if (error.code === 'auth/credential-already-in-use') {
             addToast('This phone number is already linked to another account.', 'error');
         } else if (error.code === 'auth/invalid-verification-code') {
             addToast('Invalid OTP', 'error');
         } else {
             addToast('Failed to link phone number', 'error');
         }
     } finally {
         setLinking(false);
     }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await updateProfile({
        name,
        location,
        experience,
        bio,
        age,
        photoURL
    });
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
       <div id="recaptcha-container-profile"></div>
       <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
           
           {/* Header & Profile Image */}
           <div className="flex flex-col md:flex-row items-center gap-6 mb-8">
                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-green-100 dark:border-green-900/30 shadow-lg">
                        {photoURL ? (
                            <img src={photoURL} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                <UserIcon className="text-green-600 dark:text-green-400 w-10 h-10" />
                            </div>
                        )}
                    </div>
                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera className="text-white w-8 h-8" />
                    </div>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleImageChange}
                    />
                </div>
                
                <div className="text-center md:text-left">
                    <h2 className="text-2xl font-bold dark:text-white">{t('profile')}</h2>
                    <p className="text-gray-500 dark:text-gray-400">
                        {user?.role === UserRole.FARMER ? 'Manage your farmer profile' : 'Manage your buyer profile'}
                    </p>
                </div>
           </div>

           <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                 <h3 className="text-lg font-semibold mb-4 dark:text-white flex items-center gap-2">
                    <span className="w-1 h-6 bg-green-500 rounded-full"></span>
                    Personal Information
                 </h3>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('fullName')}</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <UserIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input 
                      type="text" 
                      value={name} 
                      onChange={(e) => setName(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-green-500 focus:border-green-500" 
                      required
                    />
                  </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('age' as any)}</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input 
                      type="number" 
                      value={age} 
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g. 35"
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-green-500 focus:border-green-500" 
                    />
                  </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('location')}</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <input 
                      type="text" 
                      value={location} 
                      onChange={(e) => setLocation(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-green-500 focus:border-green-500" 
                      required
                    />
                  </div>
              </div>

              {user?.role === UserRole.FARMER && (
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('experience' as any)}</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Clock className="h-5 w-5 text-gray-400" />
                        </div>
                        <input 
                        type="text" 
                        value={experience} 
                        onChange={(e) => setExperience(e.target.value)}
                        placeholder="e.g. 5 Years"
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-green-500 focus:border-green-500" 
                        />
                    </div>
                </div>
              )}

              <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('bio' as any)} / {t('aboutMe' as any)}</label>
                  <div className="relative">
                    <div className="absolute top-3 left-3 pointer-events-none">
                      <FileText className="h-5 w-5 text-gray-400" />
                    </div>
                    <textarea 
                      value={bio} 
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell us about yourself..."
                      rows={4}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-green-500 focus:border-green-500 resize-none" 
                    />
                  </div>
              </div>

              {/* Contact Information & Linking */}
              <div className="md:col-span-2 pt-4 border-t border-gray-100 dark:border-slate-700">
                 <h3 className="text-lg font-semibold mb-4 dark:text-white flex items-center gap-2">
                    <span className="w-1 h-6 bg-green-500 rounded-full"></span>
                    Contact Information
                 </h3>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input 
                      type="text" 
                      value={user?.email || 'Not Linked'} 
                      readOnly
                      disabled
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-gray-400 cursor-not-allowed" 
                    />
                    {user?.email && <CheckCircle className="absolute right-3 top-2.5 text-green-500 w-5 h-5" />}
                  </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('phone')}</label>
                  <div className="relative">
                     <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                       <Phone className="h-5 w-5 text-gray-400" />
                     </div>
                     {user?.phoneNumber ? (
                        <>
                            <input 
                              type="text" 
                              value={user.phoneNumber} 
                              readOnly
                              disabled
                              className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-gray-400 cursor-not-allowed" 
                            />
                            <CheckCircle className="absolute right-3 top-2.5 text-green-500 w-5 h-5" />
                        </>
                     ) : (
                         <div className="flex gap-2">
                            <input 
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+91 99999 99999"
                                disabled={otpSent}
                                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-green-500 focus:border-green-500 disabled:opacity-50"
                            />
                            {!otpSent ? (
                                <button 
                                  type="button" 
                                  onClick={handleLinkPhone}
                                  disabled={linking || !phone}
                                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm whitespace-nowrap"
                                >
                                    {linking ? <Loader2 className="animate-spin w-4 h-4"/> : 'Verify'}
                                </button>
                            ) : null}
                         </div>
                     )}
                  </div>
                  
                  {/* OTP Input for Linking */}
                  {otpSent && !user?.phoneNumber && (
                      <div className="mt-3 animate-in fade-in slide-in-from-top-2">
                          <label className="block text-xs font-medium text-gray-500 mb-1">Enter OTP sent to {phone}</label>
                          <div className="flex gap-2">
                             <input 
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                placeholder="123456"
                                className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-green-500 focus:border-green-500 tracking-widest"
                             />
                             <button 
                                type="button" 
                                onClick={handleVerifyOtp}
                                disabled={linking || otp.length < 6}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm whitespace-nowrap"
                             >
                                 {linking ? <Loader2 className="animate-spin w-4 h-4"/> : 'Confirm'}
                             </button>
                             <button 
                                type="button" 
                                onClick={() => { setOtpSent(false); setOtp(''); }}
                                className="px-3 py-2 text-gray-500 hover:text-red-500"
                             >
                                 Cancel
                             </button>
                          </div>
                      </div>
                  )}
              </div>
              
              <div className="md:col-span-2 pt-6 flex justify-end">
                 <button 
                   type="submit" 
                   disabled={loading}
                   className="flex items-center gap-2 px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl transition-all shadow-lg shadow-green-500/30 disabled:opacity-50 transform hover:scale-[1.02]"
                 >
                   {loading ? (
                     <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                   ) : (
                     <Save size={18} />
                   )}
                   {t('saveChanges')}
                 </button>
              </div>
           </form>
       </div>
    </div>
  );
};

export default Profile;
