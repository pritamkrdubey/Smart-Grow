
import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../services/firebase';
import { ref, push, onValue, update, get, remove } from 'firebase/database';
import { User, ChatMessage } from '../types';
import { Send, User as UserIcon, MessageSquare, ArrowLeft, Check, CheckCheck, Trash2, MoreVertical } from 'lucide-react';

interface ChatPartner extends User {
  lastMessage?: string;
  lastMessageTime?: number;
  unreadCount?: number;
}

const Chat: React.FC = () => {
  const { user, currentChatUserId, closeChat, t, addToast } = useApp();
  const [activeChatUser, setActiveChatUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [chatPartners, setChatPartners] = useState<ChatPartner[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setShowActionsMenu(false);
    if (showActionsMenu) {
        window.addEventListener('click', handleClickOutside);
    }
    return () => window.removeEventListener('click', handleClickOutside);
  }, [showActionsMenu]);

  // 1. Fetch Chat Partners based on existing conversations in 'messages' node
  useEffect(() => {
    if (!user) return;

    const messagesRootRef = ref(db, 'messages');
    const usersRootRef = ref(db, 'users');

    const unsubscribe = onValue(messagesRootRef, async (snapshot) => {
      const data = snapshot.val();
      const partnersMap = new Map<string, { lastMessage: string, lastMessageTime: number, unreadCount: number }>();

      if (data) {
        Object.keys(data).forEach(key => {
          // Check if the current user is part of this chat key (uid1_uid2)
          if (key.includes(user.id)) {
            const ids = key.split('_');
            const otherUserId = ids[0] === user.id ? ids[1] : ids[0];
            
            // Analyze messages in this chat
            const chatMsgs: ChatMessage[] = Object.values(data[key]);
            const lastMsgObj = chatMsgs.sort((a, b) => b.timestamp - a.timestamp)[0];
            const unread = chatMsgs.filter(m => m.senderId !== user.id && !m.read).length;

            partnersMap.set(otherUserId, {
              lastMessage: lastMsgObj?.text || '',
              lastMessageTime: lastMsgObj?.timestamp || 0,
              unreadCount: unread
            });
          }
        });
      }

      // Fetch User Details for these partners
      if (partnersMap.size > 0) {
        // We fetch all users to filter (in a real app, fetch individual profiles)
        const usersSnapshot = await get(usersRootRef);
        const allUsersData = usersSnapshot.val();
        
        if (allUsersData) {
          const partnersList: ChatPartner[] = [];
          partnersMap.forEach((meta, partnerId) => {
            if (allUsersData[partnerId]) {
              partnersList.push({
                ...allUsersData[partnerId],
                ...meta
              });
            }
          });
          // Sort by last message time
          setChatPartners(partnersList.sort((a, b) => (b.lastMessageTime || 0) - (a.lastMessageTime || 0)));
        }
      } else {
        setChatPartners([]);
      }
      setLoadingList(false);
    });

    return () => unsubscribe();
  }, [user]);

  // 2. Handle switching to a specific chat (e.g. from Marketplace)
  useEffect(() => {
    if (currentChatUserId) {
        // We need to fetch the user details if not already in partners list
        const existingPartner = chatPartners.find(p => p.id === currentChatUserId);
        if (existingPartner) {
            setActiveChatUser(existingPartner);
        } else {
            // Fetch directly if new chat
            get(ref(db, `users/${currentChatUserId}`)).then(snap => {
                if (snap.exists()) {
                    setActiveChatUser(snap.val());
                }
            });
        }
    }
  }, [currentChatUserId, chatPartners]);

  // 3. Listen to Active Chat Messages & Mark as Read
  useEffect(() => {
    setMessages([]); // Clear previous messages immediately to avoid flash of wrong content
    setShowActionsMenu(false); // Close menu on chat switch

    if (!user || !activeChatUser) return;

    const chatId = user.id < activeChatUser.id 
      ? `${user.id}_${activeChatUser.id}` 
      : `${activeChatUser.id}_${user.id}`;

    const messagesRef = ref(db, `messages/${chatId}`);
    
    const unsubscribe = onValue(messagesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const msgs: ChatMessage[] = Object.values(data);
        setMessages(msgs.sort((a, b) => a.timestamp - b.timestamp));

        // Mark unread messages from the other user as read
        Object.keys(data).forEach(key => {
            const m = data[key] as ChatMessage;
            if (m.senderId !== user.id && !m.read) {
                update(ref(db, `messages/${chatId}/${key}`), { read: true });
            }
        });
      } else {
        setMessages([]);
      }
    });

    return () => unsubscribe();
  }, [user, activeChatUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim() || !user || !activeChatUser) return;

    const chatId = user.id < activeChatUser.id 
      ? `${user.id}_${activeChatUser.id}` 
      : `${activeChatUser.id}_${user.id}`;

    const newMessageRef = push(ref(db, `messages/${chatId}`));
    const newMessage: ChatMessage = {
      id: newMessageRef.key as string,
      senderId: user.id,
      text: inputText,
      timestamp: Date.now(),
      read: false
    };

    try {
        await update(ref(db, `messages/${chatId}/${newMessageRef.key}`), newMessage);
        setInputText('');
    } catch (error) {
        console.error("Error sending message:", error);
        addToast("Failed to send message", "error");
    }
  };

  const handleDeleteMessage = async (e: React.MouseEvent, messageId: string) => {
    e.stopPropagation(); // Stop click from bubbling to parent containers
    
    if (!user || !activeChatUser) return;
    if (!window.confirm("Delete this message?")) return;

    const chatId = user.id < activeChatUser.id 
      ? `${user.id}_${activeChatUser.id}` 
      : `${activeChatUser.id}_${user.id}`;

    try {
        await remove(ref(db, `messages/${chatId}/${messageId}`));
        addToast("Message deleted", "success");
    } catch (error) {
        console.error("Error deleting message:", error);
        addToast("Failed to delete message", "error");
    }
  };

  const handleDeleteConversation = async (e?: React.MouseEvent) => {
    if(e) e.stopPropagation();

    if (!user || !activeChatUser) return;
    
    if (!window.confirm("Delete entire conversation? This removes it for both users.")) return;

    const chatId = user.id < activeChatUser.id 
      ? `${user.id}_${activeChatUser.id}` 
      : `${activeChatUser.id}_${user.id}`;

    try {
        // Close chat first to reset UI state
        closeChat();
        setActiveChatUser(null);
        setShowActionsMenu(false);
        
        // Then delete data
        await remove(ref(db, `messages/${chatId}`));
        addToast("Conversation deleted", "success");
    } catch (error) {
        console.error("Error deleting conversation:", error);
        addToast("Failed to delete conversation", "error");
    }
  };

  const toggleActionsMenu = (e: React.MouseEvent) => {
      e.stopPropagation();
      setShowActionsMenu(!showActionsMenu);
  };

  return (
    <div className="flex h-[calc(100vh-140px)] bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden">
      
      {/* Sidebar - Chat List */}
      <div className={`w-full md:w-80 border-r border-gray-200 dark:border-slate-700 flex flex-col ${activeChatUser ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-700/50">
           <h2 className="font-bold text-lg dark:text-white flex items-center gap-2">
               <MessageSquare size={20} className="text-green-600" />
               {t('messages')}
           </h2>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
            {loadingList ? (
                <div className="p-4 space-y-3">
                    {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 dark:bg-slate-700 rounded-xl animate-pulse"/>)}
                </div>
            ) : chatPartners.length > 0 ? (
                chatPartners.map(u => (
                    <div 
                        key={u.id}
                        onClick={() => setActiveChatUser(u)}
                        className={`p-4 flex items-center gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors border-b border-gray-100 dark:border-slate-700/50 last:border-0 relative ${
                            activeChatUser?.id === u.id ? 'bg-green-50 dark:bg-green-900/20' : ''
                        }`}
                    >
                        <div className="relative flex-shrink-0">
                            <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-slate-600 overflow-hidden">
                                {u.photoURL ? (
                                    <img src={u.photoURL} alt={u.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <UserIcon size={20} className="text-gray-500 dark:text-gray-300" />
                                    </div>
                                )}
                            </div>
                            {/* Online Status (Simulated) */}
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                                <h3 className={`font-medium truncate ${u.unreadCount ? 'text-black dark:text-white font-bold' : 'text-gray-800 dark:text-gray-200'}`}>
                                    {u.name}
                                </h3>
                                {u.lastMessageTime && (
                                    <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2">
                                        {new Date(u.lastMessageTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </span>
                                )}
                            </div>
                            <div className="flex justify-between items-center mt-1">
                                <p className={`text-sm truncate pr-2 ${u.unreadCount ? 'text-gray-800 dark:text-white font-semibold' : 'text-gray-500 dark:text-gray-400'}`}>
                                    {u.lastMessage}
                                </p>
                                {u.unreadCount ? (
                                    <div className="w-5 h-5 bg-green-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full flex-shrink-0">
                                        {u.unreadCount}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>
                ))
            ) : (
                <div className="p-8 text-center text-gray-500 flex flex-col items-center">
                    <MessageSquare size={32} className="opacity-20 mb-2" />
                    <p className="text-sm">No chats yet.</p>
                    <p className="text-xs mt-1">Visit the Marketplace to connect!</p>
                </div>
            )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`flex-1 flex flex-col bg-gray-50/50 dark:bg-slate-900/50 ${!activeChatUser ? 'hidden md:flex' : 'flex'}`}>
        {activeChatUser ? (
            <>
                {/* Header */}
                <div className="p-4 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between shadow-sm z-20 relative">
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => { setActiveChatUser(null); closeChat(); }}
                            className="md:hidden p-2 -ml-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-slate-600 overflow-hidden flex-shrink-0 border-2 border-white dark:border-slate-700 shadow-sm">
                            {activeChatUser.photoURL ? (
                                <img src={activeChatUser.photoURL} alt={activeChatUser.name} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <UserIcon size={18} className="text-gray-500 dark:text-gray-300" />
                                </div>
                            )}
                        </div>
                        <div>
                            <span className="font-bold text-gray-800 dark:text-white block leading-tight">{activeChatUser.name}</span>
                            <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">{activeChatUser.role} • {activeChatUser.location}</span>
                        </div>
                    </div>
                    
                    <div className="relative">
                        <button 
                            onClick={toggleActionsMenu}
                            className={`p-2 rounded-lg transition-colors ${showActionsMenu ? 'bg-gray-100 dark:bg-slate-700 text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700'}`}
                        >
                            <MoreVertical size={20} />
                        </button>
                        
                        {/* State-based Dropdown Menu */}
                        {showActionsMenu && (
                             <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-100 dark:border-slate-700 py-1 z-50 animate-in fade-in zoom-in-95 duration-200">
                                <button
                                    onClick={handleDeleteConversation}
                                    className="w-full px-4 py-3 text-left text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 transition-colors font-medium"
                                >
                                    <Trash2 size={16} />
                                    Delete Conversation
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {messages.length > 0 ? (
                        messages.map(msg => {
                            const isMe = msg.senderId === user?.id;
                            return (
                                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} group items-end gap-2`}>
                                    <div className={`max-w-[85%] sm:max-w-[75%] px-4 py-2 rounded-2xl relative shadow-sm transition-all ${
                                        isMe 
                                        ? 'bg-green-600 text-white rounded-br-none' 
                                        : 'bg-white dark:bg-slate-700 text-gray-800 dark:text-gray-200 rounded-bl-none'
                                    }`}>
                                        <p className="text-sm break-words pr-6">{msg.text}</p>
                                        
                                        <div className={`flex items-center justify-end gap-1 mt-1 ${isMe ? 'text-green-100' : 'text-gray-400'}`}>
                                            <span className="text-[10px]">
                                                {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </span>
                                            {isMe && (
                                                <span className="opacity-70">
                                                    {msg.read ? <CheckCheck size={12} /> : <Check size={12} />}
                                                </span>
                                            )}
                                        </div>

                                        {/* Delete Button INSIDE Bubble */}
                                        {isMe && (
                                            <button 
                                                onClick={(e) => handleDeleteMessage(e, msg.id)}
                                                className="absolute top-1 right-1 p-1.5 text-green-200 hover:text-white hover:bg-green-700/50 rounded-full transition-all opacity-0 group-hover:opacity-100"
                                                title="Delete Message"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400">
                            <div className="p-4 bg-white dark:bg-slate-800 rounded-full mb-2">
                                <Send size={24} className="text-green-500" />
                            </div>
                            <p>Say hello to {activeChatUser.name}!</p>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <div className="p-4 bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                        <input 
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            placeholder={t('typeMessage')}
                            className="flex-1 px-4 py-3 rounded-full border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-green-500 dark:text-white transition-all"
                        />
                        <button 
                            onClick={handleSend}
                            disabled={!inputText.trim()}
                            className="p-3 bg-green-600 text-white rounded-full hover:bg-green-700 disabled:opacity-50 transition-all shadow-lg active:scale-90"
                        >
                            <Send size={20} />
                        </button>
                    </div>
                </div>
            </>
        ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-white dark:bg-slate-800/50">
                <div className="w-20 h-20 bg-green-50 dark:bg-slate-700/50 rounded-3xl flex items-center justify-center mb-6 shadow-sm rotate-3">
                    <MessageSquare size={40} className="text-green-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300">Select a conversation</h3>
                <p className="text-sm text-gray-500 mt-2">Choose a chat from the left to start messaging</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
