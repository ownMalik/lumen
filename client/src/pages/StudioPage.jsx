import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Sparkles, Wand2, Loader2, Bot, ArrowRight, Feather, Gauge, GitFork, Activity, MessageSquare, AlertCircle } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { CATEGORIES, COVERS } from '../lib/format.js';

const EXAMPLES = [
  'A neighborhood where every streetlight plays a note from the people walking under it',
  'A "reverse bookmark" that shows you the pages you kept coming back to years later',
  'A community that collectively writes one sentence per day for a decade',
  'An app that turns forgotten drafts into collaborative camping stories',
];

const TONES = ['curious', 'playful', 'poetic', 'provocative', 'technical'];

const CAPABILITIES = [
  { icon: Feather, title: 'Draft a Spark', text: 'Structured JSON from a rough thought → title, story, tags, cover, hook.' },
  { icon: Sparkles, title: 'Polish & tag', text: 'Discoverability metadata plus concrete writing suggestions.' },
  { icon: Gauge, title: 'Generous critique', text: 'Originality, clarity and impact scores with an actionable remix prompt.' },
  { icon: GitFork, title: 'AI remix', text: 'Fork any Spark with a direction, keep the lineage, publish in one click.' },
  { icon: MessageSquare, title: 'Streaming co-pilot', text: 'Token-by-token chat grounded in the Spark and its comment thread.' },
  { icon: Activity, title: 'Community Pulse', text: 'A cached editorial digest synthesized from what the room is making.' },
];

export default function StudioPage() {
  const { openComposer } = useOutletContext();
  const { aiStatus, requireAuth } = useAuth();
  const { toast } = useToast();
  const [idea, setIdea] = useState('');
  const [tone, setTone] = useState('curious');
  const [category, setCategory] = useState('Any');
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const generate = () => requireAuth(async () => {
    if (idea.trim().length < 4) return setError('Write at least a sentence of raw idea first.');
    setBusy(true); setError('');
    try {
      const { draft: result } = await api('/ai/draft', { method: 'POST', body: { idea, tone, category } });
      setDraft(result);
      toast('Gemini drafted your Spark.', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  });

  const sendToComposer = () => {
    if (!draft) return;
    openComposer({
      title: draft.title || '',
      body: draft.body || '',
      tags: draft.tags || [],
      category: CATEGORIES.includes(draft.category) ? draft.category : 'Ideas',
      cover: COVERS.some((c) => c.id === draft.cover) ? draft.cover : 'aurora',
      aiHook: draft.hook,
      aiGenerated: true,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-violet font-semibold mb-2">Google AI Studio × Gemini</p>
          <h1 className="font-serif text-5xl sm:text-6xl text-white leading-none">The AI Studio</h1>
          <p className="text-sm text-zinc-400 mt-3 max-w-2xl">
            Throw a half-formed idea at Gemini. Get a publishable Spark back — then edit, polish, and let the community remix it.
          </p>
        </div>
        <div className="glass rounded-2xl px-4 py-3 flex items-center gap-3 text-xs">
          <span className={`w-2.5 h-2.5 rounded-full ${aiStatus.enabled ? 'bg-mint pulse-glow' : 'bg-amber'}`} />
          <div>
            <p className="text-white font-medium">{aiStatus.enabled ? 'Gemini connected' : 'Key not configured'}</p>
            <p className="text-zinc-500">{aiStatus.model} · {aiStatus.provider}</p>
          </div>
        </div>
      </div>

      {!aiStatus.enabled && (
        <div className="rounded-2xl border border-amber/25 bg-amber/8 p-4 flex items-start gap-3 text-xs text-amber">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            Add your free key from <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noreferrer" className="underline hover:text-white">Google AI Studio</a> to <code className="text-white">GEMINI_API_KEY</code> in <code className="text-white">.env</code>, then restart the server. Everything else in Lumen works already.
          </p>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <section className="glass rounded-3xl p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet to-mint flex items-center justify-center"><Bot className="w-5 h-5 text-white" /></span>
            <div>
              <h2 className="font-serif text-2xl text-white">Seed an idea</h2>
              <p className="text-xs text-zinc-500">Messy is good. That's what the co-pilot is for.</p>
            </div>
          </div>

          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            rows={5}
            placeholder="What if…?"
            className="w-full rounded-2xl bg-black/30 border border-white/10 p-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet/60 resize-y"
          />

          <div>
            <p className="text-[11px] text-zinc-500 mb-2">Need a nudge? Try one:</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => setIdea(ex)}
                  className="text-left text-[11px] text-zinc-300 bg-white/5 hover:bg-violet/12 border border-white/8 hover:border-violet/30 rounded-xl px-3 py-2 max-w-full truncate transition"
                  title={ex}
                >
                  {ex.slice(0, 64)}…
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-zinc-400 block mb-2">Voice</span>
              <div className="flex flex-wrap gap-1.5">
                {TONES.map((t) => (
                  <button key={t} onClick={() => setTone(t)} className={`text-[11px] px-2.5 py-1.5 rounded-lg border transition ${tone === t ? 'bg-violet/20 border-violet/40 text-white' : 'bg-white/4 border-white/8 text-zinc-400 hover:text-white'}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <label className="block">
              <span className="text-xs text-zinc-400 block mb-2">Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-violet/60">
                <option value="Any" className="bg-surface">Surprise me</option>
                {CATEGORIES.map((c) => <option key={c} value={c} className="bg-surface">{c}</option>)}
              </select>
            </label>
          </div>

          {error && <p className="text-xs text-coral bg-coral/10 border border-coral/20 rounded-xl px-3 py-2">{error}</p>}

          <button
            onClick={generate}
            disabled={busy}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet to-coral text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60 shadow-lg shadow-violet/25 transition"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            {busy ? 'Gemini is composing…' : 'Generate a Spark'}
          </button>
        </section>

        <section className="glass rounded-3xl overflow-hidden min-h-[420px] flex flex-col">
          {draft ? (
            <div className="animate-fade-up flex flex-col flex-1">
              <div className={`relative h-40 cover cover-${draft.cover || 'aurora'} cover-orbits`}>
                <div className="absolute inset-0 bg-gradient-to-t from-[#11111b] to-transparent" />
                <span className="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-black/45 border border-white/15 text-[10px] uppercase tracking-wider text-white">{draft.category}</span>
                <span className="absolute bottom-3 right-5 font-serif italic text-6xl text-white/25">“</span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <span className="text-[10px] uppercase tracking-widest text-mint font-semibold inline-flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-3.5 h-3.5" /> Draft ready
                </span>
                <h3 className="font-serif text-3xl text-white leading-tight mb-3">{draft.title}</h3>
                {draft.hook && <p className="text-xs text-violet bg-violet/10 border border-violet/20 rounded-xl px-3 py-2 mb-3">{draft.hook}</p>}
                <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line flex-1 max-h-72 overflow-y-auto pr-1">{draft.body}</p>
                <div className="flex flex-wrap gap-1.5 my-4">
                  {(draft.tags || []).map((t) => <span key={t} className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-400">#{t}</span>)}
                </div>
                <button
                  onClick={sendToComposer}
                  className="w-full py-3 rounded-xl bg-white/8 hover:bg-white/14 border border-white/12 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition"
                >
                  Edit & publish this Spark <ArrowRight className="w-4 h-4 text-mint" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-10">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet/25 to-mint/20 border border-white/10 flex items-center justify-center mb-5 float-slow">
                <Sparkles className="w-9 h-9 text-violet" />
              </div>
              <h3 className="font-serif text-3xl text-white mb-2">Your draft appears here</h3>
              <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
                Gemini turns a raw sentence into a full Spark with a title, story, tags, category, and a cover mood — ready for your voice.
              </p>
            </div>
          )}
        </section>
      </div>

      <section>
        <h2 className="font-serif text-3xl text-white mb-4">Six ways the co-pilot joins the conversation</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CAPABILITIES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="glass rounded-2xl p-5 card-hover">
              <span className="w-9 h-9 rounded-xl bg-white/6 border border-white/10 flex items-center justify-center mb-3.5">
                <Icon className="w-4 h-4 text-violet" />
              </span>
              <h3 className="text-sm font-semibold text-white mb-1.5">{title}</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
