import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Sparkles, ChevronDown, Loader2 } from 'lucide-react';
import { LangBadge } from './LangBadge';
import { useLangDetect } from '../hooks/useLangDetect';


const QUICK_ACTIONS = [
  'How do I submit a complaint?',
  'How do I track my complaint?',
  'What complaint categories exist?',
  'How does priority work?',
];

const WELCOME = {
  role: 'assistant',
  content: "Hello! 👋 I'm **ComplaintIQ Assistant**. I can help you submit complaints, track status, understand categories, and navigate the system. What can I help you with today?",
  id: 'welcome',
};

function parseMarkdown(text) {
  // Bold
  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // Italic
  text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
  // Line breaks
  text = text.replace(/\n/g, '<br/>');
  return text;
}

export const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const detectedLang = useLangDetect(input);
  const [isTranslating, setIsTranslating] = useState(false);


  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen, messages]);

  const sendMessage = async (text) => {
    const userText = (text || input).trim();
    if (!userText || isLoading) return;

    setInput('');
    setShowQuickActions(false);
    
    const userMsg = { role: 'user', content: userText, id: Date.now() };
    const assistantMsgId = Date.now() + 1;
    const initialAssistantMsg = { role: 'assistant', content: '', id: assistantMsgId };
    
    setMessages(prev => [...prev, userMsg, initialAssistantMsg]);
    setIsLoading(true);

    try {
      let messageToSend = userText;

      if (!detectedLang.isEnglish && userText.length > 5) {
        setIsTranslating(true);
        try {
          const tRes = await fetch('http://localhost:5000/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: userText, sourceLang: detectedLang.label })
          });
          const tData = await tRes.json();
          if (tData.translated) {
            messageToSend = tData.translated;
            console.log('Chat translated to:', messageToSend);
          }
        } catch (err) {
          console.warn('Chat translation failed');
        } finally {
          setIsTranslating(false);
        }
      }

      const history = [...messages, userMsg]
        .filter(m => m.id !== 'welcome')
        .map(m => ({ role: m.role, content: m.content }));

      const res = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageToSend, history }),
      });


      if (!res.ok) throw new Error('Network response was not ok');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        fullContent += chunk;
        
        // Update the last message (the assistant one we just added)
        setMessages(prev => prev.map(m => 
          m.id === assistantMsgId ? { ...m, content: fullContent } : m
        ));
      }
    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => prev.map(m => 
        m.id === assistantMsgId 
          ? { ...m, content: "Oops! I'm having trouble connecting right now. Please make sure the server is running and try again. 🔌" } 
          : m
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([WELCOME]);
    setShowQuickActions(true);
    setInput('');
  };

  return (
    <>
      {/* Floating Button */}
      <button
        id="chatbot-toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95"
        style={{
          background: 'linear-gradient(135deg, #7c6bff 0%, #5b4de0 100%)',
          boxShadow: '0 8px 32px rgba(124,107,255,0.45)',
        }}
        aria-label="Open chatbot"
      >
        {isOpen ? (
          <ChevronDown size={22} className="text-white" />
        ) : (
          <>
            <MessageCircle size={22} className="text-white" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-[#0f0f1a] animate-pulse" />
          </>
        )}
      </button>

      {/* Chat Window */}
      <div
        id="chatbot-window"
        className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] transition-all duration-300 origin-bottom-right"
        style={{
          opacity: isOpen ? 1 : 0,
          transform: isOpen ? 'scale(1) translateY(0)' : 'scale(0.9) translateY(20px)',
          pointerEvents: isOpen ? 'all' : 'none',
        }}
      >
        <div
          className="rounded-2xl overflow-hidden flex flex-col"
          style={{
            height: '520px',
            background: 'rgba(15,15,26,0.97)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(124,107,255,0.3)',
            boxShadow: '0 24px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(124,107,255,0.1)',
          }}
        >
          {/* Header */}
          <div
            className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, rgba(124,107,255,0.25) 0%, rgba(91,77,224,0.15) 100%)',
              borderBottom: '1px solid rgba(124,107,255,0.2)',
            }}
          >
            <div className="relative">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #7c6bff, #5b4de0)' }}
              >
                <Bot size={20} className="text-white" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-[#0f0f1a]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm leading-tight flex items-center gap-1.5">
                ComplaintIQ Assistant
                <Sparkles size={12} className="text-yellow-400" />
              </p>
              <p className="text-green-400 text-xs">Online • Always here to help</p>
            </div>
            <button
              id="chatbot-clear-btn"
              onClick={clearChat}
              className="text-[rgba(255,255,255,0.4)] hover:text-white transition-colors text-xs px-2 py-1 rounded-lg hover:bg-white/10"
              title="Clear chat"
            >
              Clear
            </button>
            <button
              id="chatbot-close-btn"
              onClick={() => setIsOpen(false)}
              className="text-[rgba(255,255,255,0.4)] hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(124,107,255,0.3) transparent' }}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{
                    background: msg.role === 'user'
                      ? 'linear-gradient(135deg, #4f46e5, #7c3aed)'
                      : 'linear-gradient(135deg, #7c6bff, #5b4de0)',
                  }}
                >
                  {msg.role === 'user'
                    ? <User size={14} className="text-white" />
                    : <Bot size={14} className="text-white" />
                  }
                </div>

                {/* Bubble */}
                <div
                  className="max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed"
                  style={{
                    background: msg.role === 'user'
                      ? 'linear-gradient(135deg, rgba(124,107,255,0.35), rgba(91,77,224,0.25))'
                      : 'rgba(255,255,255,0.06)',
                    border: msg.role === 'user'
                      ? '1px solid rgba(124,107,255,0.4)'
                      : '1px solid rgba(255,255,255,0.08)',
                    color: '#e8e8f0',
                    borderBottomRightRadius: msg.role === 'user' ? '4px' : undefined,
                    borderBottomLeftRadius: msg.role === 'assistant' ? '4px' : undefined,
                  }}
                  dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.content) }}
                />
              </div>
            ))}

            {/* Typing indicator */}
            {isLoading && (
              <div className="flex gap-2.5 flex-row">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #7c6bff, #5b4de0)' }}
                >
                  <Bot size={14} className="text-white" />
                </div>
                <div
                  className="px-4 py-3 rounded-2xl rounded-bl-[4px] flex items-center gap-1.5"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  {[0, 0.15, 0.3].map((delay, i) => (
                    <span
                      key={i}
                      className="w-2 h-2 rounded-full bg-[#7c6bff]"
                      style={{ animation: `typingBounce 1.2s ${delay}s ease-in-out infinite` }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Quick Actions */}
            {showQuickActions && !isLoading && messages.length <= 1 && (
              <div className="pt-1">
                <p className="text-[rgba(255,255,255,0.35)] text-xs mb-2 pl-9">Quick questions:</p>
                <div className="flex flex-col gap-1.5 pl-9">
                  {QUICK_ACTIONS.map((q, i) => (
                    <button
                      key={i}
                      id={`quick-action-${i}`}
                      onClick={() => sendMessage(q)}
                      className="text-left text-xs px-3 py-2 rounded-xl transition-all duration-200 hover:scale-[1.02]"
                      style={{
                        background: 'rgba(124,107,255,0.1)',
                        border: '1px solid rgba(124,107,255,0.25)',
                        color: 'rgba(200,195,255,0.9)',
                      }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div
            className="px-4 py-3 flex-shrink-0"
            style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div
              className="flex items-center gap-2 rounded-xl px-3 py-2 relative lang-container"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(124,107,255,0.25)',
              }}
            >
              <input
                id="chatbot-input"
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything..."
                disabled={isLoading || isTranslating}
                className="flex-1 bg-transparent text-sm text-white placeholder-[rgba(255,255,255,0.3)] outline-none disabled:opacity-50"
              />
              <LangBadge text={input} className="!bottom-1.5 !right-12" />
              <button
                id="chatbot-send-btn"
                onClick={() => sendMessage()}
                disabled={!input.trim() || isLoading || isTranslating}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: input.trim() && !isLoading && !isTranslating
                    ? 'linear-gradient(135deg, #7c6bff, #5b4de0)'
                    : 'rgba(255,255,255,0.08)',
                }}
              >
                {isTranslating ? <Loader2 size={14} className="animate-spin text-white" /> : <Send size={14} className="text-white" />}
              </button>
            </div>

            <p className="text-center text-[10px] text-[rgba(255,255,255,0.2)] mt-2">
              ComplaintIQ AI · Powered by Gemini
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes typingBounce {
          0%, 100% { transform: translateY(0); opacity: 0.4; }
          50% { transform: translateY(-5px); opacity: 1; }
        }
      `}</style>
    </>
  );
};
