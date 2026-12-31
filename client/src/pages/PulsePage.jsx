import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, RefreshCw, Sparkles, Bot, AlertCircle } from 'lucide-react';
import SparkCard from '../components/SparkCard.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { timeAgo } from '../lib/format.js';

export default function PulsePage() {
  const { aiStatus } = useAuth();
  const { toast } = useToast();
  const [digest, setDigest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setDigest(await api('/ai/digest')); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const refresh = async () => {
    setBusy(true);
    try {
      await api('/ai/digest/refresh', { method: 'POST' });
      await load();
      toast('Fresh community pulse synthesized.', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-7 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-mint font-semibold mb-2 inline-flex items-center gap-1.5"><Activity className="w-3.5 h-3.5" /> Live editorial</p>
          <h1 className="font-serif text-5xl sm:text-6xl text-white leading-none">Community Pulse</h1>
          <p className="text-sm text-zinc-400 mt-3 max-w-xl">
            Gemini reads the room's newest Sparks and writes a short field report on what the community is exploring together.
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={busy || loading}
          className="px-4 py-2.5 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-xs font-medium text-zinc-200 inline-flex items-center gap-2 disabled:opacity-50 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-mint ${busy ? 'animate-spin' : ''}`} /> Regenerate
        </button>
      </div>

      {error && <div className="rounded-2xl bg-coral/10 border border-coral/25 p-4 text-xs text-coral flex items-center gap-2"><AlertCircle className="w-4 h-4" /> {error}</div>}

      {loading ? (
        <div className="space-y-4">
          <div className="skeleton h-56 rounded-3xl" />
          <div className="grid sm:grid-cols-3 gap-5">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-64 rounded-3xl" />)}</div>
        </div>
      ) : digest ? (
        <>
          <section className="relative overflow-hidden rounded-[2rem] glass p-8 sm:p-11">
            <div className="absolute -right-20 -top-24 w-80 h-80 rounded-full bg-gradient-to-br from-mint/20 to-violet/20 blur-3xl pointer-events-none" />
            <div className="relative max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 mb-5 text-[11px]">
                <span className="px-2.5 py-1 rounded-full bg-mint/12 border border-mint/25 text-mint inline-flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5" /> {digest.fallback ? 'Local preview' : `Synthesized by ${digest.model || 'Gemini'}`}
                </span>
                <span className="text-zinc-500">{timeAgo(digest.generatedAt)}</span>
              </div>
              <h2 className="font-serif text-4xl sm:text-5xl leading-[1.05] text-white mb-5">{digest.title}</h2>
              <p className="text-[15px] leading-[1.85] text-zinc-300 whitespace-pre-line">{digest.summary}</p>
              {digest.themes?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-6">
                  {digest.themes.map((t) => (
                    <Link key={t} to={`/?tag=${encodeURIComponent(t.toLowerCase().replace(/\s+/g, '-'))}`} className="text-xs px-3 py-1.5 rounded-full bg-white/6 border border-white/10 text-zinc-200 hover:border-violet/40 hover:text-violet transition">
                      #{t}
                    </Link>
                  ))}
                </div>
              )}
              {digest.fallback && !aiStatus.enabled && (
                <p className="text-xs text-amber mt-5">
                  Want the real AI synthesis? Add your free Google AI Studio key and hit Regenerate.
                </p>
              )}
            </div>
          </section>

          {digest.highlights?.length > 0 && (
            <section>
              <h3 className="font-serif text-3xl text-white mb-4 inline-flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-violet" /> Highlighted Sparks
              </h3>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {digest.highlights.map((s) => <SparkCard key={s.id} spark={s} />)}
              </div>
            </section>
          )}
        </>
      ) : null}
    </div>
  );
}
