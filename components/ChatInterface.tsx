import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, Wand2, MessageCircle, Moon } from 'lucide-react';
import { ChatSession } from '../services/geminiService';
import { ChatMessage } from '../types';

interface ChatInterfaceProps {
  storyContext: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ storyContext }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatSessionRef = useRef<ChatSession | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (storyContext && !chatSessionRef.current) {
      chatSessionRef.current = new ChatSession(storyContext);
      setMessages([
        {
          id: 'init',
          role: 'model',
          text: "I hope you enjoyed the story. I can help you adjust it for bedtime! Try the buttons below or ask me anything.",
          timestamp: Date.now()
        }
      ]);
    }
  }, [storyContext]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || !chatSessionRef.current || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: text.trim(),
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      let fullResponse = "";
      const modelMsgId = (Date.now() + 1).toString();
      
      setMessages(prev => [...prev, {
        id: modelMsgId,
        role: 'model',
        text: '',
        timestamp: Date.now()
      }]);

      await chatSessionRef.current.sendMessageStream(userMsg.text, (chunk) => {
        fullResponse += chunk;
        setMessages(prev => prev.map(msg => 
          msg.id === modelMsgId ? { ...msg, text: fullResponse } : msg
        ));
      });
    } catch (error) {
      console.error("Chat failed", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  const quickActions = [
    {
      icon: Wand2,
      label: "Make it Simpler",
      prompt: "Please rewrite the story to be shorter and use simpler words for a younger child. Keep the warm ending."
    },
    {
      icon: MessageCircle,
      label: "Script Mode",
      prompt: "Convert the story into a dialogue script so a parent and child can read it together. Use role names."
    },
    {
      icon: Moon,
      label: "Bedtime Summary",
      prompt: "Give me a 3-sentence gentle summary of the story to say goodnight with."
    }
  ];

  return (
    <div className="w-full max-w-2xl mx-auto mt-8 border-t border-brand-100 pt-8 animate-in fade-in duration-700">
      <div className="bg-white rounded-xl shadow-sm border border-brand-100 overflow-hidden flex flex-col h-[600px]">
        
        <div className="bg-brand-50/80 p-4 border-b border-brand-100 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-500" />
          <h3 className="font-semibold text-brand-800">Story Companion</h3>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
                ${msg.role === 'user' ? 'bg-slate-200 text-slate-600' : 'bg-brand-100 text-brand-600'}
              `}>
                {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              <div className={`
                max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm
                ${msg.role === 'user' 
                  ? 'bg-white border border-slate-200 text-slate-700 rounded-tr-sm' 
                  : 'bg-brand-50 text-brand-900 rounded-tl-sm border border-brand-100'}
              `}>
                <div className="whitespace-pre-wrap">{msg.text}</div>
              </div>
            </div>
          ))}
          {isLoading && messages[messages.length - 1]?.role === 'user' && (
             <div className="flex gap-3">
               <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0 text-brand-600">
                 <Bot className="w-5 h-5 animate-pulse" />
               </div>
               <div className="bg-brand-50 px-4 py-3 rounded-2xl rounded-tl-sm border border-brand-100">
                 <div className="flex gap-1">
                   <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                   <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                   <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                 </div>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions */}
        <div className="p-3 bg-slate-50 border-t border-brand-100 flex gap-2 overflow-x-auto scrollbar-hide">
          {quickActions.map((action, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(action.prompt)}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-2 bg-white border border-brand-200 rounded-lg text-xs font-medium text-brand-700 whitespace-nowrap hover:bg-brand-50 hover:border-brand-300 transition-colors shadow-sm disabled:opacity-50"
            >
              <action.icon className="w-3.5 h-3.5" />
              {action.label}
            </button>
          ))}
        </div>

        <div className="p-4 bg-white border-t border-slate-100">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask to add a character or change the ending..."
              className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-300 transition-all text-sm"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="p-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default ChatInterface;