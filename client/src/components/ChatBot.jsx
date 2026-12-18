import { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send } from 'lucide-react';
import api from '../services/api';

export default function ChatBot({ open: controlledOpen, onOpenChange, recordCount }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = (val) => {
    if (isControlled && onOpenChange) onOpenChange(val);
    else setInternalOpen(val);
  };

  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: "Hi! Ask me about your recent blood tests, prescriptions, or trends across your uploaded records.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;
    const question = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: question }]);
    setLoading(true);
    try {
      const { data } = await api.post('/ai/chat', { question });
      setMessages((prev) => [...prev, { role: 'ai', text: data.answer }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: "Sorry, I couldn't process that right now. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating AI Health Assistant FAB */}
      <button
        type="button"
        aria-label={open ? 'Close AI Health Assistant' : 'Open AI Health Assistant'}
        onClick={() => setOpen(!open)}
        className="fixed bottom-20 lg:bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-ai-indigo text-on-ai-indigo shadow-lg hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-indigo focus-visible:ring-offset-2 flex items-center justify-center transition-colors duration-state-change"
      >
        {open ? <X size={22} aria-hidden="true" /> : <Sparkles size={22} aria-hidden="true" />}
      </button>

      {/* AI Health Assistant Drawer */}
      {open && (
        <section
          aria-label="AI Health Assistant"
          className="fixed bottom-36 lg:bottom-24 right-4 sm:right-6 z-50 w-96 max-w-[calc(100vw-2rem)] bg-surface-container-lowest border border-outline-variant rounded-xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <header className="bg-ai-indigo text-on-ai-indigo px-gutter-md py-3 flex items-center justify-between">
            <div className="flex items-center gap-gutter-sm">
              <Sparkles size={18} aria-hidden="true" />
              <div>
                <h2 className="font-headline text-title-md text-on-ai-indigo">
                  HealthVault AI Assistant
                </h2>
                <p className="font-body text-body-sm text-on-ai-indigo/90">
                  {typeof recordCount === 'number'
                    ? `Grounded in your ${recordCount} records`
                    : 'Grounded in your medical records'}
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close AI Assistant"
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded flex items-center justify-center hover:bg-secondary transition-colors duration-state-change"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </header>

          {/* Messages */}
          <div className="p-gutter-md flex flex-col gap-gutter-sm max-h-80 min-h-[220px] overflow-y-auto bg-surface">
            {messages.map((msg, i) =>
              msg.role === 'user' ? (
                <div
                  key={i}
                  className="self-end bg-primary text-on-primary rounded-lg p-gutter-sm max-w-[85%]"
                >
                  <p className="font-body text-body-sm whitespace-pre-wrap">{msg.text}</p>
                </div>
              ) : (
                <div
                  key={i}
                  className={`rounded-lg p-gutter-sm max-w-[85%] ${
                    i === 0
                      ? 'bg-surface-container-lowest border border-outline-variant text-on-surface'
                      : 'bg-ai-indigo-container text-on-ai-indigo-container'
                  }`}
                >
                  <p className="font-body text-body-sm whitespace-pre-wrap">{msg.text}</p>
                </div>
              )
            )}

            {loading && (
              <div className="bg-ai-indigo-container text-on-ai-indigo-container rounded-lg p-gutter-sm max-w-[65%] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-ai-indigo animate-pulse" />
                <span className="w-2 h-2 rounded-full bg-ai-indigo animate-pulse delay-150" />
                <span className="w-2 h-2 rounded-full bg-ai-indigo animate-pulse delay-300" />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={sendMessage}
            className="p-gutter-sm bg-surface-container-lowest border-t border-outline-variant flex items-center gap-gutter-xs"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your health records..."
              className="flex-1 px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-sm focus:border-ai-indigo focus:outline-none focus-visible:ring-2 focus-visible:ring-ai-indigo"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded bg-ai-indigo text-on-ai-indigo flex items-center justify-center hover:bg-secondary disabled:opacity-50 transition-colors duration-state-change shrink-0"
            >
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
