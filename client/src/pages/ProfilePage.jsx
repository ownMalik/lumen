import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { Sparkles, GitFork, Heart, MessageCircle, Plus, UserRound } from 'lucide-react';
import Avatar from '../components/Avatar.jsx';
import SparkCard from '../components/SparkCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProfilePage() {
  const { handle } = useParams();
  const { user, requireAuth } = useAuth();
  const { openComposer } = useOutletContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setData(await api(`/users/${handle}`)); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [handle]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const refresh = () => load();
    window.addEventListener('lumen:refresh', refresh);
    return () => window.removeEventListener('lumen:refresh', refresh);
  }, [load]);

  const updateLocal = (id, patch) => setData((prev) => prev ? {
    ...prev, sparks: prev.sparks.map((s) => (s.id === id ? { ...s, ...patch } : s)),
  } : prev);

  if (loading) return <div className="skeleton h-64 rounded-3xl" />;
  if (error || !data) return (
    <EmptyState icon={UserRound} title="Creator not found" subtitle={error} action={<Link to="/" className="text-xs text-violet hover:underline">Back to Explore</Link>} />
  );

  const { user: person, stats, sparks } = data;
  const isMe = user?.id === person.id;

  return (
    <div className="space-y-7 animate-fade-up">
      <section className="relative overflow-hidden glass rounded-[2rem] p-7 sm:p-10">
        <div className="absolute -right-10 -top-20 w-72 h-72 rounded-full bg-gradient-to-br from-violet/25 to-coral/15 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <Avatar name={person.name} color={person.avatarColor} size="xl" className="ring-4 ring-white/10" />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-4xl sm:text-5xl text-white leading-none">{person.name}</h1>
              {isMe && <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-mint/12 border border-mint/25 text-mint">You</span>}
            </div>
            <p className="text-sm text-violet mt-1">@{person.handle}</p>
            <p className="text-sm text-zinc-300 mt-2">{person.headline}</p>
            {person.bio && <p className="text-xs text-zinc-400 mt-2 max-w-xl leading-relaxed">{person.bio}</p>}
          </div>
          {isMe && (
            <button onClick={() => requireAuth(() => openComposer())} className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet to-coral text-white text-xs font-semibold inline-flex items-center gap-2 shrink-0">
              <Plus className="w-4 h-4" /> New Spark
            </button>
          )}
        </div>

        <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-white/8">
          <Stat icon={Sparkles} label="Sparks" value={stats.sparkCount} color="text-violet" />
          <Stat icon={Heart} label="Likes received" value={stats.likesReceived} color="text-coral" />
          <Stat icon={GitFork} label="Remixes inspired" value={stats.remixesReceived} color="text-mint" />
          <Stat icon={MessageCircle} label="Comments" value={stats.commentCount} color="text-amber" />
        </div>
      </section>

      <div>
        <h2 className="font-serif text-3xl text-white mb-5">{isMe ? 'Your Sparks' : `${person.name}'s Sparks`}</h2>
        {sparks.length ? (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {sparks.map((s) => <SparkCard key={s.id} spark={s} onUpdate={updateLocal} />)}
          </div>
        ) : (
          <EmptyState title="No Sparks yet" subtitle="Every constellation starts with one idea." />
        )}
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-2xl bg-white/4 border border-white/8 p-4">
      <Icon className={`w-4 h-4 ${color} mb-2`} />
      <p className="text-2xl font-semibold text-white leading-none">{value}</p>
      <p className="text-[11px] text-zinc-500 mt-1">{label}</p>
    </div>
  );
}
