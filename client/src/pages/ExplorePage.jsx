import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import { Sparkles, Flame, Clock, Trophy, Plus, Wand2, X, Bell, SlidersHorizontal } from 'lucide-react';
import SparkCard from '../components/SparkCard.jsx';
import RightRail from '../components/RightRail.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { api } from '../lib/api.js';
import { CATEGORIES } from '../lib/format.js';
import { useAuth } from '../context/AuthContext.jsx';

const SORTS = [
  { id: 'trending', label: 'Trending', icon: Flame },
  { id: 'newest', label: 'Newest', icon: Clock },
  { id: 'top', label: 'Most loved', icon: Trophy },
];

export default function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const { openComposer } = useOutletContext();
  const navigate = useNavigate();
  const { requireAuth, aiStatus } = useAuth();
  const [data, setData] = useState({ sparks: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [liveSpark, setLiveSpark] = useState(null);

  const q = params.get('q') || '';
  const tag = params.get('tag') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || 'trending';
  const page = Number(params.get('page') || 1);
  const filtered = Boolean(q || tag || category);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const qs = new URLSearchParams({ sort, page: String(page), limit: '12' });
      if (q) qs.set('q', q);
      if (tag) qs.set('tag', tag);
      if (category) qs.set('category', category);
      const result = await api(`/sparks?${qs}`);
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [q, tag, category, sort, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const refresh = () => load();
    const onLive = (e) => setLiveSpark(e.detail);
    window.addEventListener('lumen:refresh', refresh);
    window.addEventListener('lumen:new-spark', onLive);
    return () => {
      window.removeEventListener('lumen:refresh', refresh);
      window.removeEventListener('lumen:new-spark', onLive);
    };
  }, [load]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const updateLocal = (id, patch) => {
    setData((prev) => ({ ...prev, sparks: prev.sparks.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
  };

  return (
    <div className="space-y-7">
      {!filtered && (
        <section className="relative overflow-hidden rounded-[2rem] border border-white/10 glass px-7 sm:px-12 py-10 sm:py-14">
          <div className="absolute -right-16 -top-24 w-80 h-80 rounded-full bg-gradient-to-br from-violet/35 to-coral/20 blur-3xl pointer-events-none" />
          <div className="absolute right-10 bottom-4 w-40 h-40 rounded-full border border-white/10 float-slow pointer-events-none" />
          <div className="absolute right-20 bottom-14 w-24 h-24 rounded-full border border-mint/20 pointer-events-none" />
          <div className="relative max-w-2xl animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet/12 border border-violet/25 text-[11px] text-violet font-medium mb-5">
              <Sparkles className="w-3.5 h-3.5" /> Web 2.0 · user-made · AI-augmented
            </div>
            <h1 className="font-serif text-5xl sm:text-7xl leading-[0.98] text-white tracking-tight">
              Where ideas <span className="text-gradient italic">spark</span>,<br />remix, and evolve.
            </h1>
            <p className="mt-5 text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl">
              Publish a thought, fork someone else's, argue in the comments. Gemini is your campfire — helping draft, critique, and remix while the community stays in charge.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => requireAuth(() => openComposer())}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-violet to-coral text-white text-sm font-semibold inline-flex items-center gap-2 shadow-lg shadow-violet/25 hover:opacity-95 transition"
              >
                <Plus className="w-4 h-4" /> Spark something
              </button>
              <button
                onClick={() => navigate('/studio')}
                className="px-5 py-3 rounded-xl bg-white/6 hover:bg-white/10 border border-white/10 text-sm text-zinc-100 inline-flex items-center gap-2 transition"
              >
                <Wand2 className="w-4 h-4 text-mint" /> Open AI Studio
              </button>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-xs text-zinc-500">
              <span><strong className="text-white font-semibold">{data.total || '∞'}</strong> Sparks in orbit</span>
              <span><strong className="text-mint font-semibold">{aiStatus.enabled ? 'Live' : 'Ready'}</strong> Gemini co-pilot</span>
              <span><strong className="text-coral font-semibold">100%</strong> forkable ideas</span>
            </div>
          </div>
        </section>
      )}

      {liveSpark && (
        <div className="rounded-2xl border border-mint/30 bg-mint/10 px-4 py-3 flex items-center gap-3 animate-fade-up">
          <Bell className="w-4 h-4 text-mint shrink-0" />
          <p className="text-xs text-zinc-200 flex-1 truncate">
            Just landed: <strong className="text-white">“{liveSpark.title}”</strong> by {liveSpark.author?.name}
          </p>
          <button onClick={() => { setParam('sort', 'newest'); setLiveSpark(null); }} className="text-xs text-mint hover:text-white font-medium shrink-0">
            See it
          </button>
          <button onClick={() => setLiveSpark(null)} className="text-zinc-500 hover:text-white"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_310px] gap-7 items-start">
        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/8">
              {SORTS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setParam('sort', id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition ${sort === id ? 'bg-violet/20 text-white border border-violet/30' : 'text-zinc-400 hover:text-white'}`}
                >
                  <Icon className="w-3.5 h-3.5" /> {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500" />
              <select
                value={category}
                onChange={(e) => setParam('category', e.target.value)}
                className="rounded-xl bg-white/5 border border-white/8 px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-violet/50"
              >
                <option value="" className="bg-surface">All categories</option>
                {CATEGORIES.map((c) => <option key={c} value={c} className="bg-surface">{c}</option>)}
              </select>
            </div>
          </div>

          {(q || tag || category) && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span>{data.total} result{data.total === 1 ? '' : 's'}</span>
              {q && <span className="px-2.5 py-1 rounded-full bg-white/6 border border-white/10 text-zinc-200">“{q}” <button onClick={() => setParam('q', '')}><X className="w-3 h-3 inline" /></button></span>}
              {tag && <span className="px-2.5 py-1 rounded-full bg-violet/15 border border-violet/30 text-violet">#{tag} <button onClick={() => setParam('tag', '')}><X className="w-3 h-3 inline" /></button></span>}
              {category && <span className="px-2.5 py-1 rounded-full bg-white/6 border border-white/10 text-zinc-200">{category} <button onClick={() => setParam('category', '')}><X className="w-3 h-3 inline" /></button></span>}
              <button onClick={() => setParams({})} className="text-zinc-500 hover:text-white underline ml-1">Clear all</button>
            </div>
          )}

          {error && <p className="text-sm text-coral bg-coral/10 border border-coral/20 rounded-xl px-4 py-3">{error}</p>}

          {loading ? (
            <div className="grid sm:grid-cols-2 gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="glass rounded-3xl overflow-hidden">
                  <div className="skeleton h-36" />
                  <div className="p-5 space-y-3"><div className="skeleton h-6 w-4/5 rounded" /><div className="skeleton h-3 w-full rounded" /><div className="skeleton h-3 w-2/3 rounded" /></div>
                </div>
              ))}
            </div>
          ) : data.sparks.length ? (
            <>
              <div className="grid sm:grid-cols-2 gap-5">
                {data.sparks.map((spark) => <SparkCard key={spark.id} spark={spark} onUpdate={updateLocal} />)}
              </div>
              {data.pages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => setParam('page', String(page - 1))}
                    className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-zinc-300 disabled:opacity-30 hover:bg-white/10 transition"
                  >Previous</button>
                  <span className="text-xs text-zinc-500 px-2">Page {page} of {data.pages}</span>
                  <button
                    disabled={page >= data.pages}
                    onClick={() => setParam('page', String(page + 1))}
                    className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-zinc-300 disabled:opacity-30 hover:bg-white/10 transition"
                  >Next</button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              title="No Sparks in this corner yet"
              subtitle="Try clearing a filter, or be the first to publish an idea here."
              action={<button onClick={() => requireAuth(() => openComposer())} className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet to-coral text-white text-xs font-semibold">Create the first Spark</button>}
            />
          )}
        </div>

        <RightRail />
      </div>
    </div>
  );
}
