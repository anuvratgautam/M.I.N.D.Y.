import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Trash2, 
  Bot, 
  User, 
  CheckCircle2,
  Sparkles,
  BrainCircuit,
  Clock
} from 'lucide-react';

const API_URL = "http://localhost:8000";

const App = () => {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [messages, setMessages] = useState([
    { 
      type: 'ai', 
      content: 'Hello! I am M.I.N.D.Y. 🧠 \n\nI can:\n1. Manage tasks ("Buy milk tomorrow")\n2. Summarize text ("Summarize this: ...")\n3. Chat ("Tell me a joke")' 
    }
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchTasks = async () => {
    try {
      const res = await fetch(`${API_URL}/tasks`);
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error("Backend error", err);
    }
  };

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;

    const userText = input;
    setMessages(prev => [...prev, { type: 'user', content: userText }]);
    setInput('');
    setLoading(true);

    try {
      // Unified Endpoint handles everything now
      const res = await fetch(`${API_URL}/tasks/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ natural_text: userText }),
      });
      const data = await res.json();

      setMessages(prev => [...prev, { type: 'ai', content: data.details.reply }]);
      
      // Only refresh tasks if a task was actually created
      if (data.details.is_task) {
        fetchTasks();
      }
    } catch (err) {
      setMessages(prev => [...prev, { type: 'error', content: "M.I.N.D.Y. is offline." }]);
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (id) => {
    await fetch(`${API_URL}/tasks/${id}`, { method: 'DELETE' });
    fetchTasks();
  };

  // Date Formatter
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  // Category Styles
  const getCategoryStyles = (cat) => {
    switch(cat?.toLowerCase()) {
      case 'work': return 'bg-blue-50 text-blue-700 border-l-4 border-blue-500';
      case 'personal': return 'bg-purple-50 text-purple-700 border-l-4 border-purple-500';
      case 'health': return 'bg-emerald-50 text-emerald-700 border-l-4 border-emerald-500';
      case 'finance': return 'bg-amber-50 text-amber-700 border-l-4 border-amber-500';
      case 'education': return 'bg-rose-50 text-rose-700 border-l-4 border-rose-500';
      default: return 'bg-gray-50 text-gray-700 border-l-4 border-gray-400';
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans text-gray-800">
      
      {/* --- LEFT SIDEBAR: TASKS PANEL --- */}
      <div className="w-96 bg-white border-r border-gray-200 flex flex-col hidden md:flex shadow-sm z-10">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="font-bold text-xl flex items-center gap-2 text-gray-800 tracking-tight">
              <BrainCircuit size={24} className="text-indigo-600" />
              M.I.N.D.Y.
            </h2>
            <p className="text-xs text-gray-400 font-medium ml-8">Memory System</p>
          </div>
          <div className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-1 rounded-md">
            {tasks.length} Active
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/30">
          {tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-300">
              <CheckCircle2 size={48} className="mb-3 opacity-20" />
              <p className="text-sm font-medium">No pending tasks</p>
              <p className="text-xs">Old tasks are auto-deleted!</p>
            </div>
          ) : (
            tasks.map((task) => (
              <div 
                key={task.id} 
                className={`relative p-4 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 group bg-white ${getCategoryStyles(task.category)}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] uppercase tracking-wider font-bold opacity-70">
                    {task.category}
                  </span>
                  <button 
                    onClick={() => deleteTask(task.id)} 
                    className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-50 opacity-0 group-hover:opacity-100"
                    title="Complete Task"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <h3 className="text-sm font-semibold text-gray-800 leading-snug mb-3">
                  {task.content}
                </h3>
                <div className="flex items-center gap-2 text-xs font-medium opacity-80">
                  <Clock size={12} />
                  <span className={`${task.deadline === new Date().toISOString().split('T')[0] ? 'text-red-500 font-bold' : ''}`}>
                    {formatDate(task.deadline)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* --- RIGHT MAIN AREA: CHAT --- */}
      <div className="flex-1 flex flex-col relative bg-white">
        
        {/* Chat Header */}
        <div className="h-16 border-b border-gray-100 flex items-center px-6 justify-between sticky top-0 bg-white/90 backdrop-blur z-20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <Sparkles size={16} />
            </div>
            <div>
              <h1 className="font-bold text-gray-800 text-sm">Unified Assistant</h1>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-[10px] text-gray-400 font-medium">Online</span>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 ${msg.type === 'user' ? 'flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm border ${
                msg.type === 'user' ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-gray-200 text-indigo-600'
              }`}>
                {msg.type === 'user' ? <User size={14} /> : <Bot size={16} />}
              </div>

              <div className={`max-w-[75%] px-5 py-3.5 rounded-2xl shadow-sm text-sm leading-relaxed whitespace-pre-wrap ${
                msg.type === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none shadow-indigo-200' 
                  : 'bg-white border border-gray-100 text-gray-700 rounded-tl-none'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-4">
              <div className="w-8 h-8 bg-white border border-gray-200 rounded-full flex items-center justify-center">
                <Bot size={16} className="text-indigo-600" />
              </div>
              <div className="flex items-center gap-1 bg-white px-4 py-3 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm">
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto relative flex gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend(e)}
              placeholder="Ask me anything, or give me a task..."
              className="flex-1 bg-gray-50 text-gray-800 border-0 rounded-xl px-5 py-4 focus:ring-2 focus:ring-indigo-100 focus:bg-white transition outline-none shadow-inner text-sm"
            />
            
            <button 
              onClick={(e) => handleSend(e)}
              disabled={loading || !input.trim()}
              className="px-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition disabled:opacity-50 shadow-lg shadow-indigo-200 flex items-center justify-center transform active:scale-95"
            >
              <Send size={20} />
            </button>
          </div>
          <div className="text-center mt-3">
             <p className="text-[10px] text-gray-300 font-medium">Auto-Deletion Active • Unified AI</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default App;