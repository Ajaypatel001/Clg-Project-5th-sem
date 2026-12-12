import { Cpu, Send, MessageSquare } from 'lucide-react';
import Card from '../components/Card';
import { useState } from 'react';
import { apiFetch } from '../services/api';

export default function ChatbotPage() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm your AgroWatch AI assistant. Ask me about irrigation, soil NPK/pH, weather spraying windows, seeds, mandi prices, or government tokens.", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = async (e) => {
    e.preventDefault();
    const prompt = input.trim();
    if (!prompt) return;
    
    const userMessage = { id: Date.now(), text: prompt, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    
    try {
      const data = await apiFetch('/api/chatbot', {
        method: 'POST',
        body: JSON.stringify({ message: prompt })
      });
      
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        text: data.botReply || data.text || "Sorry, I couldn't process that.", 
        sender: 'bot' 
      }]);
    } catch (error) {
      console.error('Chatbot API error:', error);
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        text: "Error connecting to AgroBot.", 
        sender: 'bot' 
      }]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center">
          <Cpu className="w-6 h-6 mr-2 text-emerald-600 dark:text-farm-neon" />
          AI Chatbot Assistant
        </h1>
        <p className="text-slate-500 dark:text-gray-400 mt-1">Context-aware guidance using your farm crop, location, soil, and weather data.</p>
      </div>
      
      <Card title="AgroBot Conversation" icon={MessageSquare}>
        <div className="overflow-y-auto p-2 space-y-4 h-[380px]">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[78%] p-3.5 rounded-2xl text-sm ${
                msg.sender === 'user' 
                  ? 'bg-emerald-600 text-white rounded-tr-none' 
                  : 'bg-slate-100 dark:bg-farm-dark text-slate-800 dark:text-gray-200 rounded-tl-none border border-slate-200 dark:border-farm-border'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
        </div>
        
        <div className="pt-4 mt-4 border-t border-slate-100 dark:border-farm-border">
          <form onSubmit={handleSend} className="flex space-x-2">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about crops, weather, soil, seeds, or gov tokens..." 
              className="flex-1 px-4 py-2.5 bg-white dark:bg-farm-dark border border-slate-200 dark:border-farm-border rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button 
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white p-2.5 px-5 rounded-xl transition-colors flex items-center justify-center"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}
