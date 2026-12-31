import { useEffect, useState } from 'react';
import { Sparkles, Wand2, Loader2, Check, RotateCcw, Send, Bot, AlertCircle } from 'lucide-react';
import Modal from './Modal.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { CATEGORIES, COVERS } from '../lib/format.js';

export default function ComposerModal({ open, onClose, initial = null, onCreated, onUpdated }) {
  const { aiStatus, requireAuth } = useAuth();
  const { toast } = useToast();
  const editing = Boolean(initial?.id);

  const [form, setForm] = useState(blankForm());
  const [idea, setIdea] = useState('');
  const [tone, setTone] = useState('curious');
  const [suggestions, setSuggestions] = useState([]);
  const [aiTouched, setAiTouched] = useState(false);
  const [busyAction, setBusyAction] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setForm(initial ? {
      title: initial.title || '',
      body: initial.body || '',
      tags: (initial.tags || []).join(', '),
      category: initial.category || 'Ideas',
      cover: initial.cover || 'aurora',
      remixOf: initial.remixOf || null,
    } : blankForm());
    setIdea('');
    setSuggestions([]);
    setAiTouched(Boolean(initial?.aiGenerated));
    setError('');
  }, [open, initial]);

  const draftWithAi = () => requireAuth(async () => {
    if (idea.trim().length < 4) return setError('Describe your idea in a sentence or two first.');
    setBusyAction('draft'); setError('');
    try {
      const { draft } = await api('/ai/draft', { method: 'POST', body: { idea, tone, category: form.category } });
      setForm({
        title: draft.title || '',
        body: draft.body || '',
        tags: (draft.tags || []).join(', '),
        category: CATEGORIES.includes(draft.category) ? draft.category : form.category,
        cover: COVERS.some((c) => c.id === draft.cover) ? draft.cover : form.cover,
      });
      setAiTouched(true);
      setSuggestions([]);
      if (draft.hook) setIdea(draft.hook);
      toast('Gemini drafted a Spark — make it yours!', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  });

  const polishWithAi = () => requireAuth(async () => {
    setBusyAction('enhance'); setError('');
    try {
      const { enhancement } = await api('/ai/enhance', {
        method: 'POST',
        body: { title: form.title, body: form.body },
      });
      setSuggestions(enhancement.suggestions || []);
      setForm((prev) => ({
        ...prev,
        tags: (enhancement.tags || prev.tags.split(',').map((t) => t.trim())).join(', '),
        category: CATEGORIES.includes(enhancement.category) ? enhancement.category : prev.category,
        cover: COVERS.some((c) => c.id === enhancement.cover) ? enhancement.cover : prev.cover,
      }));
      setAiTouched(true);
      toast('AI polish applied — review the suggestions below.', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  });

  const publish = () => requireAuth(async () => {
    if (form.title.trim().length < 3 || form.body.trim().length < 10) {
      return setError('Add a title (3+ chars) and a body (10+ chars) before publishing.');
    }
    setBusyAction('publish'); setError('');
    const payload = {
      ...form,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      aiGenerated: aiTouched,
    };
    try {
      if (editing) {
        const { spark } = await api(`/sparks/${initial.id}`, { method: 'PATCH', body: payload });
        onUpdated?.(spark);
        toast('Spark updated.', 'success');
      } else {
        const { spark } = await api('/sparks', { method: 'POST', body: payload });
        onCreated?.(spark);
        toast('Your Spark is live in the community!', 'success');
      }
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  });

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-3xl" label="Spark composer">
      <div className="p-6 sm:p-8 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center gap-3 mb-6 pr-10">
          <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet to-coral flex items-center justify-center shadow-lg shadow-violet/25">
            <Sparkles className="w-5 h-5 text-white" />
          </span>
          <div>
            <h2 className="font-serif text-3xl leading-none text-white">{editing ? 'Refine your Spark' : 'Create a Spark'}</h2>
            <p className="text-xs text-zinc-400 mt-1">Publish an idea, invite the community to remix it.</p>
          </div>
        </div>

        {/* AI brainstorm bar */}
        <div className="rounded-2xl p-4 border border-violet/25 bg-gradient-to-br from-violet/12 via-transparent to-mint/8 mb-6">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold text-violet inline-flex items-center gap-1.5">
              <Bot className="w-4 h-4" /> Gemini brainstorm
            </span>
            <span className="text-[10px] text-zinc-500">{aiStatus.enabled ? `Powered by ${aiStatus.model}` : 'Add GEMINI_API_KEY to enable'}</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); draftWithAi(); } }}
              placeholder="Rough idea: what if a city had a shared soundtrack…"
              className="flex-1 rounded-xl bg-black/35 border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet/60"
            />
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="rounded-xl bg-black/35 border border-white/10 px-3 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-violet/60"
            >
              {['curious', 'playful', 'poetic', 'provocative', 'technical'].map((t) => (
                <option key={t} value={t} className="bg-surface">{t}</option>
              ))}
            </select>
            <button
              onClick={draftWithAi}
              disabled={busyAction === 'draft'}
              className="rounded-xl px-4 py-2.5 bg-gradient-to-r from-violet to-fuchsia-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-95 disabled:opacity-60 transition shrink-0"
            >
              {busyAction === 'draft' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              Draft with AI
            </button>
          </div>
          {!aiStatus.enabled && (
            <p className="text-[11px] text-amber mt-2.5 inline-flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" /> AI features are off until you add a key from{' '}
              <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noreferrer" className="underline hover:text-white">Google AI Studio</a>.
              You can still publish manually.
            </p>
          )}
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="text-xs font-medium text-zinc-300">Title</span>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={140}
              placeholder="Give your idea a name worth remembering"
              className="mt-1.5 w-full rounded-xl bg-black/30 border border-white/10 px-4 py-3 font-serif text-2xl text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet/60"
            />
          </label>

          <label className="block">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-300">Story</span>
              <button
                onClick={polishWithAi}
                disabled={busyAction === 'enhance'}
                className="text-[11px] text-mint hover:text-white inline-flex items-center gap-1 transition disabled:opacity-50"
              >
                {busyAction === 'enhance' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                AI polish & tags
              </button>
            </div>
            <textarea
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              rows={9}
              maxLength={6000}
              placeholder="Paint the picture, explain the spark, and end with a question the community can run with…"
              className="mt-1.5 w-full rounded-xl bg-black/30 border border-white/10 px-4 py-3 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-violet/60 resize-y"
            />
          </label>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-zinc-300">Tags <span className="text-zinc-500">(comma separated)</span></span>
              <input
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="web2, community, design"
                className="mt-1.5 w-full rounded-xl bg-black/30 border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet/60"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-zinc-300">Category</span>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1.5 w-full rounded-xl bg-black/30 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet/60"
              >
                {CATEGORIES.map((c) => <option key={c} value={c} className="bg-surface">{c}</option>)}
              </select>
            </label>
          </div>

          <div>
            <span className="text-xs font-medium text-zinc-300 block mb-2">Cover mood</span>
            <div className="flex flex-wrap gap-2">
              {COVERS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setForm({ ...form, cover: c.id })}
                  className={`relative w-14 h-9 rounded-lg cover cover-${c.id} ring-2 transition ${form.cover === c.id ? 'ring-white scale-105' : 'ring-transparent opacity-65 hover:opacity-100'}`}
                  title={c.label}
                >
                  {form.cover === c.id && <Check className="w-4 h-4 text-white absolute inset-0 m-auto drop-shadow" />}
                </button>
              ))}
            </div>
          </div>

          {suggestions.length > 0 && (
            <div className="rounded-2xl bg-mint/8 border border-mint/20 p-4">
              <p className="text-xs font-semibold text-mint mb-2 inline-flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> Gemini's suggestions</p>
              <ul className="space-y-1.5 text-xs text-zinc-300 list-disc list-inside">
                {suggestions.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          )}

          {error && <p className="text-xs text-coral bg-coral/10 border border-coral/20 rounded-xl px-3.5 py-2.5">{error}</p>}

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => { setForm(blankForm()); setSuggestions([]); setAiTouched(false); setError(''); }}
              className="text-xs text-zinc-500 hover:text-zinc-200 inline-flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
            <div className="flex gap-2.5">
              <button onClick={onClose} className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-zinc-300 transition">
                Cancel
              </button>
              <button
                onClick={publish}
                disabled={busyAction === 'publish'}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet to-coral text-white text-sm font-semibold inline-flex items-center gap-2 hover:opacity-95 disabled:opacity-60 transition shadow-lg shadow-violet/20"
              >
                {busyAction === 'publish' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {editing ? 'Save changes' : 'Publish Spark'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function blankForm() {
  return { title: '', body: '', tags: '', category: 'Ideas', cover: 'aurora', remixOf: null };
}
