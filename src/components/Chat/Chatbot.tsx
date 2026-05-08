import React, { useState, useEffect, useRef } from 'react';
import { Trash2, Loader2, X, Bot } from 'lucide-react';
import axios from 'axios';

const HF_TOKEN = import.meta.env.VITE_AI_TOKEN;
const HF_ENDPOINT = 'https://router.huggingface.co/v1/chat/completions';
const HF_MODEL = 'meta-llama/Llama-3.2-1B-Instruct:novita';
const USE_MOCK = !HF_TOKEN || HF_TOKEN === '';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatbotProps {
  issContext: string;
  newsContext: string;
}

// Simple rule-based mock AI for demo purposes
const mockAI = (userMsg: string, issContext: string, newsContext: string): string => {
  const msg = userMsg.toLowerCase();

  // ISS queries
  if (msg.includes('iss') || msg.includes('location') || msg.includes('where')) {
    const match = issContext.match(/Latitude: ([\d.-]+), Longitude: ([\d.-]+)/);
    const loc = issContext.match(/Location: ([^.]+)/);
    if (match) {
      return `The ISS is currently at ${match[1]}° latitude, ${match[2]}° longitude${loc ? `, over ${loc[1]}` : ''}.`;
    }
  }

  if (msg.includes('speed')) {
    const match = issContext.match(/Speed: ([\d,]+) km\/h/);
    if (match) return `The ISS is traveling at ${match[1]} km/h.`;
  }

  if (msg.includes('people') || msg.includes('crew') || msg.includes('astronaut')) {
    const match = issContext.match(/People in space: (\d+)/);
    const crew = issContext.match(/Crew: ([^.]+)/);
    if (match) {
      return `There are ${match[1]} people in space right now.${crew ? ` Crew: ${crew[1]}.` : ''}`;
    }
  }

  if (msg.includes('position') || msg.includes('tracked')) {
    const match = issContext.match(/Positions tracked: (\d+)/);
    if (match) return `I've tracked ${match[1]} ISS positions so far.`;
  }

  // News queries
  if (msg.includes('news') || msg.includes('headline') || msg.includes('article')) {
    const match = newsContext.match(/Category: (\w+)\. (\d+) articles/);
    if (match) {
      const headlines = newsContext.split('\n').slice(2, 5).join('\n');
      return `Current category: ${match[1]}. ${match[2]} articles loaded.\n\nTop headlines:\n${headlines}`;
    }
  }

  // Greetings
  if (msg.match(/^(hi|hello|hey|greetings)/)) {
    return "Hello! I can answer questions about the ISS location, speed, crew, and news headlines. What would you like to know?";
  }

  return "I only know dashboard data. Try asking about ISS location, speed, crew, or news headlines.";
};

export const Chatbot: React.FC<ChatbotProps> = ({ issContext, newsContext }) => {
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem('chat_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('chat_history', JSON.stringify(messages.slice(-30)));
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      let botResponse: string;

      if (USE_MOCK) {
        // Use mock AI
        await new Promise(resolve => setTimeout(resolve, 500)); // simulate delay
        botResponse = mockAI(userMsg.content, issContext, newsContext);
      } else {
        // Use HF router — meta-llama/Llama-3.2-1B-Instruct via novita provider
        const systemPrompt = `You are a dashboard assistant. Answer ONLY using the data below. If the answer is not in the data, say "I only know dashboard data."

ISS DATA:
${issContext}

NEWS DATA:
${newsContext}

Rules: No outside knowledge. Keep answers short and factual.`;

        const response = await axios.post(
          HF_ENDPOINT,
          {
            model: HF_MODEL,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userMsg.content },
            ],
            max_tokens: 300,
            temperature: 0.3,
          },
          {
            headers: {
              Authorization: `Bearer ${HF_TOKEN}`,
              'Content-Type': 'application/json',
            },
            timeout: 30000,
          }
        );

        botResponse =
          response.data?.choices?.[0]?.message?.content ||
          "I couldn't process that request.";
      }

      setMessages(prev => [...prev, { role: 'assistant', content: botResponse }]);
    } catch (err: any) {
      // Fallback to mock AI on error
      const fallback = mockAI(userMsg.content, issContext, newsContext);
      setMessages(prev => [...prev, { role: 'assistant', content: fallback }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      className="chat-panel"
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
    >
      {/* Header */}
      <div className="chat-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bot size={16} style={{ color: 'var(--accent-blue)' }} />
          AI Assistant {USE_MOCK && <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>(Demo Mode)</span>}
        </div>
        <button
          onClick={() => setMessages([])}
          title="Clear chat"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-muted)',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <Trash2 size={13} /> Clear
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="chat-messages" style={{ flex: 1 }}>
        {messages.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: 12,
              padding: '20px 10px',
            }}
          >
            <Bot size={28} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
            Ask me about ISS location, speed, crew, or news headlines.
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`chat-bubble ${msg.role === 'user' ? 'user' : 'bot'}`}
            style={{ whiteSpace: 'pre-wrap' }}
          >
            {msg.content}
          </div>
        ))}

        {isLoading && (
          <div className="chat-bubble bot" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Loader2 size={13} className="animate-spin" />
            <span>Thinking...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="chat-input-row">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask from dashboard data only"
          className="chat-input"
          disabled={isLoading}
        />
        <button
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="chat-send-btn"
        >
          Send
        </button>
      </div>
    </div>
  );
};

// Floating button version (kept for mobile fallback)
export const FloatingChatbot: React.FC<ChatbotProps> = (props) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: '#e05c5c',
            color: '#fff',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(224,92,92,0.4)',
            zIndex: 50,
          }}
        >
          <Bot size={22} />
        </button>
      )}

      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            width: 340,
            height: 480,
            zIndex: 50,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 1 }}>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: '#e05c5c',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={14} />
            </button>
          </div>
          <Chatbot {...props} />
        </div>
      )}
    </>
  );
};
