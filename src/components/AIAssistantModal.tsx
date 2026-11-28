import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  HelpCircle, 
  Loader2, 
  BookOpen, 
  Terminal 
} from 'lucide-react';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
  activeTrap?: number;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  isOpen,
  onClose,
  initialQuery = '',
  activeTrap = 1,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [isLoading, setIsLoading] = useState(false);

  React.useEffect(() => {
    if (isOpen && initialQuery) {
      setQuery(initialQuery);
    }
  }, [isOpen, initialQuery]);
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    {
      sender: 'ai',
      text: `### 🎓 Lead Enterprise Data Architect
Welcome to the **Enterprise Data Reconciliation Capstone Lab**!

I am here to guide you through the 4 difficult traps of corporate merger data engineering:
1. **Scale & Vectorization (100k Rows)** — Why \`iterrows()\` fails and how SIMD vectorization speeds up runs by 2,000x.
2. **Unstructured Data & Regex** — How to extract JSON from server logs while filtering corrupted HTTP 502 traces.
3. **Temporal Forex Gaps** — Why an standard INNER JOIN silently drops 28% of your data on weekends, and how \`ffill\` fixes it.
4. **SCD Customer Versioning** — How SQL Window Functions (\`ROW_NUMBER() OVER PARTITION BY\`) isolate latest profiles without Cartesian fanouts.

Click any quick topic below or ask your own question!`,
    },
  ]);

  if (!isOpen) return null;

  const quickQuestions = [
    'Why does a naive INNER JOIN drop 28% of transactions on forex time-series data?',
    'How does vectorization optimize Pandas processing over 100,000 rows?',
    'What is the SQL syntax for ROW_NUMBER() OVER PARTITION BY in SCD customer deduplication?',
    'How do I write a Python regex to parse JSON from messy server logs?',
  ];

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || query;
    if (!textToSend.trim() || isLoading) return;

    setMessages((prev) => [...prev, { sender: 'user', text: textToSend }]);
    setQuery('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trapId: activeTrap,
          userQuery: textToSend,
          contextData: { activeTrap },
        }),
      });

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: data.analysis || 'Analysis completed.' },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'Unable to reach AI server. Please check your connection or environment settings.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl shadow-2xl h-[640px] flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="bg-slate-800/90 px-6 py-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-purple-500/20 text-purple-400 rounded-xl">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Senior Data Architect AI Tutor
              </h3>
              <p className="text-xs text-slate-400">
                Deep-dive into corporate merger data reconciliation and the 4 traps
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-700 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Stream */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 text-xs leading-relaxed">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${
                m.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {m.sender === 'ai' && (
                <div className="p-2 bg-purple-600/20 border border-purple-500/30 text-purple-400 rounded-xl h-fit">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] p-4 rounded-2xl ${
                  m.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-bl-none prose prose-invert prose-xs'
                }`}
              >
                <div className="whitespace-pre-wrap font-sans">{m.text}</div>
              </div>

              {m.sender === 'user' && (
                <div className="p-2 bg-blue-600/20 border border-blue-500/30 text-blue-400 rounded-xl h-fit">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3">
              <div className="p-2 bg-purple-600/20 text-purple-400 rounded-xl h-fit">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl rounded-bl-none text-slate-400 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                <span>Senior Architect is analyzing reconciliation query...</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-6 py-2 bg-slate-950/60 border-t border-slate-800 flex overflow-x-auto gap-2 no-scrollbar">
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="px-3 py-1 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] whitespace-nowrap border border-slate-700/60 transition-all cursor-pointer shrink-0"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-slate-800/80 border-t border-slate-700 flex items-center gap-3">
          <input
            type="text"
            id="ai-tutor-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage();
            }}
            placeholder="Ask about vectorization, regex log parsing, forex ffill, or SQL window functions..."
            className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-purple-500"
          />
          <button
            id="ai-tutor-send-btn"
            onClick={() => handleSendMessage()}
            disabled={isLoading || !query.trim()}
            className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </div>

      </div>
    </div>
  );
};
