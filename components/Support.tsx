
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MessageCircle, Send, Plus, ChevronDown, Loader2 } from 'lucide-react';
import { chatWithAI } from '../services/geminiService';
import { UserRole } from '../types';

const Support: React.FC = () => {
    const { t, addToast, user } = useApp();
    const [messages, setMessages] = useState<{role: 'user' | 'bot', text: string}[]>([
        { role: 'bot', text: user?.role === UserRole.BUYER ? 'Hello! I can help you find farmers or navigate the marketplace.' : 'Hello! I am your farming assistant. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    
    // Support Form State
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // FAQ State
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

    const farmerFaqs = [
        { 
            q: "How do I calibrate soil sensors?", 
            a: "To calibrate, place the sensor in dry soil first to set the 0% point, then in saturated soil for the 100% point. Go to Device Settings > Calibration." 
        },
        { 
            q: "Can I control devices when offline?", 
            a: "No, internet connection is required for remote control via the app. However, any automated schedules you have set will continue to run locally on the device hardware." 
        },
        { 
            q: "How do I add a new user?", 
            a: "Only Admins can add new users. If you are an admin, navigate to the Admin Panel and click 'Add Farmer'." 
        },
        { 
            q: "Why is my pump not starting?", 
            a: "Check if the 'Manual' mode is enabled. If 'Auto' mode is on, the pump will only start based on the soil moisture threshold settings." 
        }
    ];

    const buyerFaqs = [
        {
            q: "How do I contact a farmer?",
            a: "You can find contact details like phone number and email on the farmer's card in the Marketplace. Simply tap the 'Call' or 'Email' button."
        },
        {
            q: "How can I trust the seller?",
            a: "Look for completed profiles with bio and verified contact details. We encourage you to speak directly with the farmer before making large purchases."
        },
        {
            q: "Is payment handled in the app?",
            a: "Currently, SmartGrow connects you directly with farmers. All payments and delivery arrangements are handled externally between you and the seller."
        },
        {
            q: "How do I update my profile?",
            a: "Go to the 'Profile' tab in the menu to update your name, contact information, and location."
        }
    ];

    const faqs = user?.role === UserRole.BUYER ? buyerFaqs : farmerFaqs;

    const toggleFaq = (index: number) => {
        setOpenFaqIndex(openFaqIndex === index ? null : index);
    };

    const handleChatSend = async () => {
        if (!input.trim()) return;
        const userMsg = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setLoading(true);

        const history = messages.map(m => `${m.role}: ${m.text}`);
        // Inject user role context into history for better AI responses
        const roleContext = user?.role === UserRole.BUYER ? "[User is a Buyer looking for produce]" : "[User is a Farmer managing crops]";
        const response = await chatWithAI(`${roleContext} ${userMsg}`, history);
        
        setMessages(prev => [...prev, { role: 'bot', text: response }]);
        setLoading(false);
    };

    const handleTicketSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!subject.trim() || !message.trim()) {
            addToast("Please fill in all fields", "error");
            return;
        }

        setSubmitting(true);

        try {
            // Using FormSubmit.co to send email via AJAX
            const response = await fetch("https://formsubmit.co/ajax/ayushbar7970@gmail.com", {
                method: "POST",
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    subject: `SmartGrow Support (${user?.role}): ${subject}`,
                    message: message,
                    user_email: user?.email || 'No Email (Phone User)',
                    user_name: user?.name || 'Unknown User',
                    user_role: user?.role || 'Unknown',
                    _template: 'table', // FormSubmit option for nice table formatting
                    _captcha: "false" // Disable captcha to prevent failures
                })
            });

            if (response.ok) {
                addToast(t('ticketSubmitted' as any), 'success');
                setSubject('');
                setMessage('');
            } else {
                addToast("Failed to send ticket. Please try again.", "error");
            }
        } catch (error) {
            console.error("Email Error:", error);
            addToast("Network error. Please try again later.", "error");
        } finally {
            setSubmitting(false);
        }
    };

    const handleManualEmail = () => {
        const mailtoLink = `mailto:ayushbar7970@gmail.com?subject=SmartGrow Support: ${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
        window.open(mailtoLink, '_blank');
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-140px)]">
            <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
                    <h2 className="text-xl font-bold mb-4 dark:text-white">FAQs</h2>
                    <div className="space-y-3">
                        {faqs.map((faq, i) => (
                            <div key={i} className="border border-gray-200 dark:border-slate-700 rounded-lg overflow-hidden transition-all duration-200">
                                <button 
                                    onClick={() => toggleFaq(i)}
                                    className="w-full flex justify-between items-center p-4 text-left bg-gray-50 dark:bg-slate-700/50 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                                >
                                    <span className="font-medium text-gray-800 dark:text-gray-200 text-sm">{faq.q}</span>
                                    <ChevronDown 
                                        size={16} 
                                        className={`text-gray-500 transition-transform duration-300 ${openFaqIndex === i ? 'rotate-180' : ''}`} 
                                    />
                                </button>
                                <div 
                                    className={`overflow-hidden transition-all duration-300 ease-in-out ${
                                        openFaqIndex === i ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'
                                    }`}
                                >
                                    <div className="p-4 text-sm text-gray-600 dark:text-gray-400 bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700">
                                        {faq.a}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                 <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
                    <h2 className="text-xl font-bold mb-4 dark:text-white">{t('contactUs')}</h2>
                    <form className="space-y-3" onSubmit={handleTicketSubmit}>
                         <input 
                            type="text" 
                            placeholder={t('subject' as any)} 
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className="w-full p-2 rounded border border-gray-200 bg-gray-50 text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-green-500 outline-none" 
                            required
                         />
                         <textarea 
                            placeholder={t('message' as any)} 
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="w-full p-2 rounded border border-gray-200 h-24 bg-gray-50 text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-green-500 outline-none resize-none"
                            required
                        ></textarea>
                         <button 
                            type="submit"
                            disabled={submitting}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg w-full hover:bg-green-700 transition-colors font-medium flex justify-center items-center gap-2"
                         >
                             {submitting && <Loader2 size={16} className="animate-spin" />}
                             {t('submitTicket' as any)}
                         </button>
                         
                         {/* Fallback button if automatic sending fails */}
                         <button
                            type="button"
                            onClick={handleManualEmail}
                            className="w-full text-center text-sm text-gray-500 hover:text-green-600 dark:text-gray-400 dark:hover:text-green-400 mt-2 underline"
                         >
                            Sent Manually (Open Email App)
                         </button>
                    </form>
                </div>
            </div>

            {/* Chatbot Interface */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col overflow-hidden h-full">
                <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-green-50 dark:bg-slate-700/50 flex items-center gap-2">
                    <MessageCircle className="text-green-600 dark:text-green-400" />
                    <span className="font-bold text-gray-800 dark:text-white">AI Assistant</span>
                </div>
                
                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                    {messages.map((m, i) => (
                        <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] p-3 rounded-2xl ${
                                m.role === 'user' 
                                ? 'bg-green-600 text-white rounded-br-none' 
                                : 'bg-gray-100 dark:bg-slate-700 text-gray-800 dark:text-gray-200 rounded-bl-none'
                            }`}>
                                {m.text}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex justify-start">
                             <div className="bg-gray-100 dark:bg-slate-700 p-3 rounded-2xl rounded-bl-none">
                                <div className="flex gap-1">
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-gray-200 dark:border-slate-700 flex gap-2">
                    <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                        <Plus size={20} />
                    </button>
                    <input 
                        type="text" 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleChatSend()}
                        placeholder="Type your question..."
                        className="flex-1 bg-gray-50 dark:bg-slate-900 border-none rounded-full px-4 focus:ring-2 focus:ring-green-500 dark:text-white outline-none"
                    />
                    <button 
                        onClick={handleChatSend}
                        className="p-2 bg-green-600 text-white rounded-full hover:bg-green-700 disabled:opacity-50 transition-colors"
                        disabled={loading || !input.trim()}
                    >
                        <Send size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Support;
