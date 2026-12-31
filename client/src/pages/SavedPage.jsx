import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Bookmark, Sparkles } from 'lucide-react';
import SparkCard from '../components/SparkCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function SavedPage() {
  const { user, openAuth, requireAuth } = useAuth();
  const { openComposer } = useOutletContext();
  const [sparks, setSparks] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) { setSparks([]); setLoading(false); return; }
    setLoading(true);
    try {
      const data = await api('/sparks/saved');
      setSparks(data.sparks || []);
    } finally { setLoading(false); }
  }, [user]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const refresh = () => load();
    window.addEventListener('lumen:refresh', refresh);
    return () => window.removeEventListener('lumen:refresh', refresh);
  }, [load]);

  const updateLocal = (id, patch) => setSparks((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  if (!user) return (
    <EmptyState
      icon={Bookmark}
      title="Your personal constellation"
      subtitle="Sign in to save Sparks you want to revisit, remix, or argue with later."
      action={<button onClick={() => openAuth('login')} className="px-5 py-3 rounded-xl bg-gradient-to-r from-violet to-coral text-white text-sm font-semibold">Sign in to save</button>}
    />
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-amber font-semibold mb-2">Your collection</p>
        <h1 className="font-serif text-5xl text-white">Saved Sparks</h1>
        <p className="text-sm text-zinc-400 mt-2">Ideas you bookmarked for another day.</p>
      </div>
      {loading ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-72 rounded-3xl" />)}
        </div>
      ) : sparks.length ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {sparks.map((s) => <SparkCard key={s.id} spark={s} onUpdate={updateLocal} />)}
        </div>
      ) : (
        <EmptyState
          icon={Sparkles}
          title="Nothing saved yet"
          subtitle="Tap the bookmark on any Spark to keep it here."
          action={<button onClick={() => requireAuth(() => openComposer())} className="px-4 py-2.5 rounded-xl bg-white/8 border border-white/10 text-xs text-white">Create a Spark instead</button>}
        />
      )}
    </div>
  );
}
