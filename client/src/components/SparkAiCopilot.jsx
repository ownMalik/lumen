import { useState } from 'react';
import { Bot, Send, Sparkles, Loader2, MessageSquare, Gauge, GitFork, Star, ArrowRight, AlertCircle } from 'lucide-react';
import { api, streamAiChat } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { COVERS } from '../lib/format.js';

const SUGGESTIONS = [
  'What is the boldest extension of this idea?',
  'What would someone reasonably disagree with?',
  'Give me a conversation starter for the comments.',
];

export default function SparkAiCopilot({ spark, onRemixCreated }) {
  const { aiStatus, requireAuth } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState('ask');
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [critique, setCritique] = useState(null);
  const [direction, setDirection] = useState('');
  const [remix, setRemix] = useState(null);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');

  const ask = (text) => requireAuth(async () => {
    const q = String(text || question).trim();
    if (!q || streaming) return;
    setQuestion('');
    setError('');
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: 'user', content: q }, { role: 'assistant', content: '' }]);
    setStreaming(true);
    try {
      await streamAiChat(
        { sparkId: spark.id, question: q, history },
        {
          onDelta: (chunk) => setMessages((prev) => {
            const next = [...prev];
            next[next.length - 1] = { ...next[next.length - 1], content: next[next.length - 1].content + chunk };
            return next;
          }),
          onError: (err) => {
            setError(err.message);
            setMessages((prev) => prev.slice(0, -1));
          },
        }
      );
    } catch (err) {
      setError(err.message);
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setStreaming(false);
    }
  });

  const runCritique = () => requireAuth(async () => {
    setBusy('critique'); setError('');
    try {
      const data = await api('/ai/critique', { method: 'POST', body: { sparkId: spark.id } });
      setCritique(data.critique);
      setDirection(data.critique.remixPrompt || '');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  });

  const runRemix = () => requireAuth(async () => {
    setBusy('remix'); setError('');
    try {
      const data = await api('/ai/remix', { method: 'POST', body: { sparkId: spark.id, direction: direction || 'surprise' } });
      setRemix(data.remix);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  });

  const publishRemix = () => requireAuth(async () => {
    if (!remix) return;
    setBusy('publish'); setError('');
    try {
      const payload = {
        title: remix.title,
        body: remix.body,
        tags: remix.tags || [],
        category: spark.category,
        cover: COVERS.some((c) => c.id === remix.cover) ? remix.cover : 'aurora',
        remixOf: spark.id,
        aiGenerated: true,
        aiHook: remix.note || '',
      };
      const { spark: created } = await api('/sparks', { method: 'POST', body: payload });
      toast('Remix published with lineage to the original!', 'success');
      onRemixCreated?.(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  });

  return (
    <div className="glass rounded-3xl overflow-hidden">
      <div className="p-5 pb-0 flex items-center gap-2.5">
        <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet to-mint flex items-center justify-center shadow-lg shadow-violet/20">
          <Bot className="w-5 h-5 text-white" />
        </span>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-white">Gemini Co-pilot</h3>
          <p className="text-[11px] text-zinc-500 truncate">{aiStatus.enabled ? `Google AI Studio · ${aiStatus.model}` : 'Connected to Google AI Studio (key needed)'}</p>
        </div>
        <Sparkles className="w-4 h-4 text-mint pulse-glow" />
      </div>

      <div className="px-5 pt-4 flex gap-1 border-b border-white/8">
        {[
          { id: 'ask', label: 'Ask', icon: MessageSquare },
          { id: 'critique', label: 'Critique', icon: Gauge },
          { id: 'remix', label: 'Remix', icon: GitFork },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setTab(id); setError(''); }}
            className={`px-3 py-2.5 text-xs font-medium inline-flex items-center gap-1.5 border-b-2 transition ${tab === id ? 'border-violet text-white' : 'border-transparent text-zinc-500 hover:text-zinc-200'}`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      <div className="p-5">
        {!aiStatus.enabled && (
          <div className="rounded-xl bg-amber/8 border border-amber/20 p-3 text-[11px] text-amber mb-4 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Add your free key from{' '}
              <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noreferrer" className="underline hover:text-white">Google AI Studio</a>
              {' '}to <code className="text-white/90">GEMINI_API_KEY</code> in <code className="text-white/90">.env</code> and restart the server.
            </span>
          </div>
        )}

        {tab === 'ask' && (
          <div className="space-y-3">
            <div className={`space-y-3 ${messages.length ? 'max-h-72 overflow-y-auto pr-1' : ''}`}>
              {messages.length === 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-zinc-400 leading-relaxed mb-3">Ask anything about this Spark — the co-pilot reads the post and the community comments.</p>
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => ask(s)}
                      className="w-full text-left text-xs text-zinc-300 hover:text-white bg-white/4 hover:bg-violet/12 border border-white/8 hover:border-violet/30 rounded-xl px-3.5 py-2.5 transition flex items-center justify-between gap-2"
                    >
                      <span>{s}</span><ArrowRight className="w-3.5 h-3.5 text-violet shrink-0" />
                    </button>
                  ))}
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${m.role === 'user' ? 'bg-violet/20 border border-violet/30 text-white ml-6' : 'bg-white/5 border border-white/8 text-zinc-200 mr-4'}`}>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500 mb-1">{m.role === 'user' ? 'You' : 'Gemini'}</span>
                  {m.content || (streaming && <span className="text-zinc-500 animate-pulse">thinking…</span>)}
                </div>
              ))}
            </div>
            <div className="flex gap-2 pt-1">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ask(); } }}
                placeholder="Ask about this Spark…"
                className="flex-1 rounded-xl bg-black/35 border border-white/10 px-3 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet/60"
              />
              <button
                onClick={() => ask()}
                disabled={streaming || !question.trim()}
                className="w-9 rounded-xl bg-gradient-to-br from-violet to-coral text-white flex items-center justify-center disabled:opacity-40 transition"
                aria-label="Send"
              >
                {streaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        {tab === 'critique' && (
          <div className="space-y-4">
            {!critique ? (
              <div className="text-center py-4">
                <p className="text-xs text-zinc-400 leading-relaxed mb-4">Get a generous, specific critique — originality, clarity, impact, and a remix prompt.</p>
                <button
                  onClick={runCritique}
                  disabled={busy === 'critique'}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet to-fuchsia-500 text-white text-xs font-semibold inline-flex items-center gap-2 hover:opacity-95 disabled:opacity-60"
                >
                  {busy === 'critique' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Gauge className="w-4 h-4" />}
                  Run AI critique
                </button>
              </div>
            ) : (
              <div className="space-y-4 animate-fade-up">
                <p className="text-xs text-zinc-200 leading-relaxed">{critique.verdict}</p>
                <div className="space-y-2">
                  {['originality', 'clarity', 'impact'].map((key) => (
                    <div key={key} className="flex items-center gap-3">
                      <span className="text-[11px] text-zinc-400 capitalize w-20">{key}</span>
                      <div className="flex-1 h-1.5 rounded-full bg-white/8 overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-violet to-mint" style={{ width: `${Math.min(10, Math.max(0, critique[key])) * 10}%` }} />
                      </div>
                      <span className="text-[11px] text-white font-semibold w-6 text-right">{critique[key]}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-mint mb-1.5 inline-flex items-center gap-1"><Star className="w-3.5 h-3.5" /> Strengths</p>
                  <ul className="text-xs text-zinc-300 space-y-1 list-disc list-inside">{(critique.strengths || []).map((s, i) => <li key={i}>{s}</li>)}</ul>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-amber mb-1.5">Could be even stronger</p>
                  <ul className="text-xs text-zinc-300 space-y-1 list-disc list-inside">{(critique.improvements || []).map((s, i) => <li key={i}>{s}</li>)}</ul>
                </div>
                <button
                  onClick={() => { setTab('remix'); setDirection(critique.remixPrompt || ''); }}
                  className="text-xs text-violet hover:text-white inline-flex items-center gap-1.5"
                >
                  <GitFork className="w-3.5 h-3.5" /> Turn this into a remix
                </button>
              </div>
            )}
          </div>
        )}

        {tab === 'remix' && (
          <div className="space-y-3.5">
            <p className="text-xs text-zinc-400 leading-relaxed">Give Gemini a direction and publish a fresh Spark that credits this one as its origin.</p>
            <label className="block">
              <span className="text-[11px] font-medium text-zinc-300">Remix direction</span>
              <textarea
                value={direction}
                onChange={(e) => setDirection(e.target.value)}
                rows={3}
                placeholder="e.g. Take the opposite stance, or imagine it as a real product spec…"
                className="mt-1.5 w-full rounded-xl bg-black/35 border border-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet/60 resize-y"
              />
            </label>
            <button
              onClick={runRemix}
              disabled={busy === 'remix'}
              className="w-full py-2.5 rounded-xl bg-white/6 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {busy === 'remix' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-mint" />}
              Generate remix
            </button>

            {remix && (
              <div className="rounded-2xl bg-violet/10 border border-violet/25 p-4 space-y-2.5 animate-fade-up">
                <p className="text-[10px] uppercase tracking-wider text-violet font-semibold">AI-generated twist: {remix.note}</p>
                <h4 className="font-serif text-xl text-white leading-tight">{remix.title}</h4>
                <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line max-h-48 overflow-y-auto">{remix.body}</p>
                <button
                  onClick={publishRemix}
                  disabled={busy === 'publish'}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet to-coral text-white text-xs font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60"
                >
                  {busy === 'publish' ? <Loader2 className="w-4 h-4 animate-spin" /> : <GitFork className="w-4 h-4" />}
                  Publish this remix
                </button>
              </div>
            )}
          </div>
        )}

        {error && <p className="text-xs text-coral bg-coral/10 border border-coral/20 rounded-xl px-3 py-2 mt-3">{error}</p>}
      </div>
    </div>
  );
}
