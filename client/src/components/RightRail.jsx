import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Users, Activity, ArrowRight, Sparkles } from 'lucide-react';
import Avatar from './Avatar.jsx';
import { api } from '../lib/api.js';

export default function RightRail() {
  const [tags, setTags] = useState([]);
  const [creators, setCreators] = useState([]);
  const [digest, setDigest] = useState(null);

  useEffect(() => {
    api('/sparks/tags').then((d) => setTags(d.tags || [])).catch(() => {});
    api('/users/top').then((d) => setCreators(d.creators || [])).catch(() => {});
    api('/ai/digest').then(setDigest).catch(() => {});
  }, []);

  return (
    <aside className="space-y-5">
      <section className="glass rounded-3xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-4 h-4 text-mint" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">Community Pulse</h3>
          {digest?.fallback && <span className="ml-auto text-[10px] text-amber">Preview</span>}
        </div>
        {digest ? (
          <div className="space-y-3">
            <Link to="/pulse" className="font-serif text-xl leading-tight text-white hover:text-violet transition block">
              {digest.title}
            </Link>
            <p className="text-xs text-zinc-400 leading-relaxed line-clamp-4">{digest.summary}</p>
            {digest.themes?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {digest.themes.map((t) => (
                  <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-mint/10 border border-mint/20 text-mint">{t}</span>
                ))}
              </div>
            )}
            <Link to="/pulse" className="text-[11px] text-violet inline-flex items-center gap-1 hover:text-white transition">
              Read full digest <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="skeleton h-4 rounded w-3/4" />
            <div className="skeleton h-3 rounded w-full" />
            <div className="skeleton h-3 rounded w-5/6" />
          </div>
        )}
      </section>

      <section className="glass rounded-3xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-coral" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">Trending tags</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.length ? tags.slice(0, 14).map((t) => (
            <Link
              key={t.name}
              to={`/?tag=${encodeURIComponent(t.name)}`}
              className="text-xs px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-coral/15 border border-white/8 hover:border-coral/30 text-zinc-300 hover:text-white transition inline-flex items-center gap-1.5"
            >
              #{t.name} <span className="text-[10px] text-zinc-500">{t.count}</span>
            </Link>
          )) : Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-7 w-16 rounded-xl" />)}
        </div>
      </section>

      <section className="glass rounded-3xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-4 h-4 text-violet" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">Top makers</h3>
        </div>
        <div className="space-y-3">
          {creators.length ? creators.map((c, i) => (
            <Link key={c.id} to={`/u/${c.handle}`} className="flex items-center gap-3 group">
              <span className="text-[11px] text-zinc-600 w-4">{i + 1}</span>
              <Avatar name={c.name} color={c.avatarColor} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-zinc-200 truncate group-hover:text-violet transition">{c.name}</p>
                <p className="text-[10px] text-zinc-500">@{c.handle} · {c.sparkCount} sparks</p>
              </div>
              <span className="text-[11px] text-coral font-medium">{c.likes} ♥</span>
            </Link>
          )) : Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-8 rounded-xl" />)}
        </div>
      </section>

      <div className="rounded-3xl p-5 border border-violet/20 bg-gradient-to-br from-violet/15 via-transparent to-coral/10">
        <Sparkles className="w-5 h-5 text-violet mb-3" />
        <h4 className="font-serif text-xl text-white mb-1.5">Web 2.0, with a co-pilot</h4>
        <p className="text-xs text-zinc-400 leading-relaxed mb-3">
          Every Spark is user-made, forkable, and discussable. Gemini helps you start, critique, and remix — never replaces the room.
        </p>
        <Link to="/studio" className="text-[11px] font-semibold text-violet hover:text-white inline-flex items-center gap-1">
          Open AI Studio <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </aside>
  );
}
