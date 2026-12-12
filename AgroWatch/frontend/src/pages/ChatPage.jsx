import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Send, Search, ArrowLeft, MessageCircle } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ChatPage() {
  const [searchParams] = useSearchParams();
  const initialUserId = searchParams.get('user');
  const { user } = useAuth();

  const [farmers, setFarmers] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileShowChat, setMobileShowChat] = useState(Boolean(initialUserId));
  const messagesEndRef = useRef(null);

  useEffect(() => {
    apiFetch('/api/messages/conversations/list')
      .then(data => {
        const list = Array.isArray(data) ? data : [];
        setFarmers(list);
        if (initialUserId) {
          const match = list.find(f => String(f.id) === String(initialUserId));
          if (match) setActiveUser(match);
          else if (list[0]) setActiveUser(list[0]);
        } else if (list[0]) {
          setActiveUser(list[0]);
        }
      })
      .catch(err => console.error('Error loading chat list:', err));
  }, [initialUserId]);

  useEffect(() => {
    if (!activeUser) return;
    const loadMessages = () => {
      apiFetch(`/api/messages/${activeUser.id}`)
        .then(data => setMessages(Array.isArray(data) ? data : []))
        .catch(() => {});
    };
    loadMessages();
    const timer = setInterval(loadMessages, 6000);
    return () => clearInterval(timer);
  }, [activeUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !activeUser) return;

    try {
      const res = await apiFetch('/api/messages', {
        method: 'POST',
        body: JSON.stringify({ receiver_id: activeUser.id, message: messageText.trim() })
      });
      setMessages(prev => [...prev, res.data]);
      setMessageText('');
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredFarmers = farmers.filter(f => (f.name || '').toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="w-full bg-white dark:bg-farm-card rounded-2xl shadow-sm border border-slate-200 dark:border-farm-border overflow-hidden flex h-[calc(100vh-11rem)]">
        
        {/* Sidebar */}
        <div className={`${mobileShowChat ? 'hidden md:flex' : 'flex'} w-full md:w-80 border-r border-slate-200 dark:border-farm-border flex-col bg-slate-50/70 dark:bg-farm-dark/40 shrink-0`}>
          <div className="p-4 border-b border-slate-200 dark:border-farm-border bg-white dark:bg-farm-card">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Farmer Messages</h2>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search farmers..." 
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-farm-dark border border-slate-200 dark:border-farm-border rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredFarmers.length === 0 ? (
              <p className="text-xs text-slate-400 text-center p-6">No farmers found</p>
            ) : filteredFarmers.map(farmer => (
              <button
                key={farmer.id}
                onClick={() => {
                  setActiveUser(farmer);
                  setMobileShowChat(true);
                }}
                className={`w-full flex items-center p-4 border-b border-slate-100 dark:border-farm-border transition-colors ${
                  activeUser?.id === farmer.id ? 'bg-emerald-50 dark:bg-farm-neon/10' : 'hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                <img
                  src={farmer.image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(farmer.name || 'F')}&background=random&color=fff`}
                  alt={farmer.name}
                  className="w-11 h-11 rounded-full mr-3 object-cover border border-slate-200"
                />
                <div className="text-left overflow-hidden">
                  <h3 className="font-semibold text-sm text-slate-900 dark:text-white truncate">{farmer.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-gray-400 truncate">{farmer.location || 'India'} · {farmer.primary_crop || 'Farmer'}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`${mobileShowChat ? 'flex' : 'hidden md:flex'} flex-1 flex-col bg-slate-50/40 dark:bg-farm-dark/20 relative min-w-0`}>
          {activeUser ? (
            <>
              <div className="p-4 border-b border-slate-200 dark:border-farm-border bg-white dark:bg-farm-card flex items-center justify-between">
                <div className="flex items-center">
                  <button
                    onClick={() => setMobileShowChat(false)}
                    className="md:hidden mr-3 p-2 text-slate-500 hover:bg-slate-100 rounded-full"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <img
                    src={activeUser.image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(activeUser.name || 'F')}&background=random&color=fff`}
                    alt={activeUser.name}
                    className="w-10 h-10 rounded-full mr-3 object-cover"
                  />
                  <div>
                    <Link to={`/farmer/${activeUser.id}`} className="font-bold text-slate-900 dark:text-white hover:underline">
                      {activeUser.name}
                    </Link>
                    <p className="text-xs text-emerald-600 dark:text-farm-neon font-medium">{activeUser.location || 'AgroWatch Farmer'}</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center flex-col text-slate-400 space-y-2">
                    <MessageCircle className="w-10 h-10 opacity-40" />
                    <p className="text-sm">Start a conversation with {activeUser.name}</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = user && Number(msg.sender_id) === Number(user.id);
                    return (
                      <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm ${
                          isMe
                            ? 'bg-emerald-600 text-white rounded-br-none'
                            : 'bg-white dark:bg-farm-card border border-slate-200 dark:border-farm-border text-slate-800 dark:text-gray-200 rounded-bl-none'
                        }`}>
                          <p className="text-sm">{msg.message}</p>
                          <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-emerald-100' : 'text-slate-400'}`}>
                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 bg-white dark:bg-farm-card border-t border-slate-200 dark:border-farm-border">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                  <input
                    type="text"
                    placeholder={`Message ${activeUser.name}...`}
                    className="flex-1 bg-slate-100 dark:bg-farm-dark border border-transparent focus:bg-white dark:focus:bg-farm-dark focus:border-emerald-500 rounded-full px-4 py-2.5 text-sm text-slate-900 dark:text-white outline-none transition-all"
                    value={messageText}
                    onChange={e => setMessageText(e.target.value)}
                  />
                  <button 
                    type="submit" 
                    disabled={!messageText.trim()}
                    className={`p-2.5 rounded-full transition-colors ${
                      messageText.trim() 
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm' 
                        : 'bg-slate-200 dark:bg-farm-dark text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
              Select a farmer to start chatting
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
