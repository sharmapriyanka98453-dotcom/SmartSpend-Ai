import { useEffect, useRef, useState } from 'react';
import { Bot, Send, User, Sparkles, RotateCcw, CircleHelp } from 'lucide-react';
import { PageHeader, Notice } from '../components/ui';
import {
  SUGGESTED_QUESTIONS,
  fallbackAnswer,
  type ChatMessage,
} from '../lib/chatbot';
import { currentSeason } from '../lib/crops';
import { useApp } from '../lib/context';

const STORAGE_KEY = 'agrismart-chat';

function loadHistory(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as ChatMessage[];
  } catch {
    // corrupted history — start fresh
  }
  return [];
}

function timeNow(): string {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export default function AgriBot() {
  const app = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>(loadHistory);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-50)));
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const topCrop = (() => {
    const counts = new Map<string, number>();
    for (const c of app.crops) counts.set(c.name, (counts.get(c.name) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  })();

  const send = (text: string) => {
    const q = text.trim();
    if (!q || thinking) return;
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: 'user', text: q, source: 'user', time: timeNow() };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setThinking(true);

    window.setTimeout(() => {
      const answer = fallbackAnswer(q, {
        season: currentSeason(),
        farmCount: app.farms.length,
        topCrop,
      });
      setMessages((m) => [
        ...m,
        { id: crypto.randomUUID(), role: 'bot', text: answer, source: 'fallback', time: timeNow() },
      ]);
      setThinking(false);
    }, 500);
  };

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="AgriBot — Farming Assistant" subtitle="Ask anything about crops, soil, irrigation and more" icon={Bot} />

      <Notice kind="info">
        <span className="flex items-start gap-2">
          <CircleHelp size={16} className="mt-0.5 shrink-0" />
          AgriBot is running in <strong>offline guidance mode</strong> — answers come from a
          built-in farming knowledge base, not a live AI model. It covers common topics well,
          but for region-specific advice contact your local KVK or Kisan Call Center
          (1800-180-1551).
        </span>
      </Notice>

      <div className="card flex h-[65vh] flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-green-700 text-white">
              <Bot size={17} />
            </div>
            <div>
              <p className="text-sm font-bold">AgriBot</p>
              <p className="text-xs text-slate-400">Knowledge-base guidance · {currentSeason()} season</p>
            </div>
          </div>
          <button onClick={clearChat} className="btn-secondary !px-3 !py-1.5 text-xs" title="Clear chat history">
            <RotateCcw size={13} /> Clear
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {messages.length === 0 && (
            <div className="grid h-full place-items-center text-center text-slate-400">
              <div>
                <Bot size={44} className="mx-auto text-emerald-300 dark:text-emerald-700" />
                <p className="mt-3 max-w-sm text-sm">
                  Namaste! Ask me about crop selection, irrigation, soil health, fertilizers,
                  plant diseases or seasonal farming.
                </p>
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  m.role === 'user'
                    ? 'bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400'
                    : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                }`}
              >
                {m.role === 'user' ? <User size={15} /> : <Bot size={15} />}
              </div>
              <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${m.role === 'user' ? 'bg-sky-500 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.text}</p>
                {m.role === 'bot' && (
                  <p className="mt-2 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <Sparkles size={10} /> {m.source === 'fallback' ? 'Knowledge-base answer (not live AI)' : 'AI answer'}
                  </p>
                )}
                <p className={`mt-1 text-[10px] ${m.role === 'user' ? 'text-white/60' : 'text-slate-400'}`}>{m.time}</p>
              </div>
            </div>
          ))}

          {thinking && (
            <div className="flex gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <Bot size={15} />
              </div>
              <div className="flex items-center gap-1.5 rounded-2xl bg-slate-100 px-4 py-3 dark:bg-slate-800">
                <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '0ms' }} />
                <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '150ms' }} />
                <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                disabled={thinking}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-xs text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-500/50 dark:hover:bg-emerald-500/10"
              >
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-3"
          >
            <input
              className="input flex-1"
              placeholder="Ask about crops, soil, irrigation, pests…"
              value={input}
              maxLength={500}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn-primary" disabled={thinking || input.trim() === ''}>
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
