import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Sparkles, Compass, Wand2, Bookmark, UserRound, Activity, Plus, Search, LogOut, Menu, X, Radio,
} from 'lucide-react';
import Avatar from './Avatar.jsx';
import AuthModal from './AuthModal.jsx';
import ComposerModal from './ComposerModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const NAV = [
  { to: '/', label: 'Explore', icon: Compass, end: true },
  { to: '/studio', label: 'AI Studio', icon: Wand2 },
  { to: '/pulse', label: 'Pulse', icon: Activity },
  { to: '/saved', label: 'Saved', icon: Bookmark },
];

export default function Layout() {
  const { user, aiStatus, logout, openAuth, requireAuth } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [live, setLive] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerInitial, setComposerInitial] = useState(null);

  const openComposer = (initial = null) => {
    setComposerInitial(initial);
    setComposerOpen(true);
  };
  const refresh = () => window.dispatchEvent(new Event('lumen:refresh'));

  useEffect(() => {
    const source = new EventSource('/api/events');
    source.addEventListener('connected', () => setLive(true));
    source.addEventListener('spark:created', (event) => {
      try {
        const { spark } = JSON.parse(event.data);
        window.dispatchEvent(new CustomEvent('lumen:new-spark', { detail: spark }));
        if (spark.author?.id !== user?.id) {
          toast(`New Spark: “${spark.title.slice(0, 52)}”`, 'info');
        }
      } catch { /* ignore malformed event */ }
    });
    source.onerror = () => setLive(false);
    return () => source.close();
  }, [toast, user?.id]);

  const search = (e) => {
    e.preventDefault();
    navigate(query.trim() ? `/?q=${encodeURIComponent(query.trim())}` : '/');
  };

  const sidebar = (
    <div className="flex flex-col h-full">
      <Link to="/" className="flex items-center gap-3 px-5 py-6 group">
        <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet via-fuchsia-500 to-coral flex items-center justify-center shadow-lg shadow-violet/30 group-hover:scale-105 transition">
          <Sparkles className="w-5 h-5 text-white" />
        </span>
        <div>
          <p className="font-serif text-3xl leading-none text-white tracking-tight">Lumen</p>
          <p className="text-[10px] tracking-[0.18em] uppercase text-zinc-500 mt-1">Ideas · Remix · AI</p>
        </div>
      </Link>

      <button
        onClick={() => requireAuth(() => openComposer())}
        className="mx-4 mb-6 py-3 rounded-2xl bg-gradient-to-r from-violet to-coral text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-lg shadow-violet/25 hover:opacity-95 transition"
      >
        <Plus className="w-4 h-4" /> New Spark
      </button>

      <nav className="px-3 space-y-1 flex-1">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition ${
              isActive ? 'bg-violet/15 text-white border border-violet/25' : 'text-zinc-400 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </NavLink>
        ))}
        {user && (
          <NavLink
            to={`/u/${user.handle}`}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition ${
              isActive ? 'bg-violet/15 text-white border border-violet/25' : 'text-zinc-400 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <UserRound className="w-4 h-4" /> My profile
          </NavLink>
        )}
      </nav>

      <div className="p-4 space-y-3">
        <div className="rounded-2xl bg-white/4 border border-white/8 p-3.5">
          <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-200 mb-1">
            <span className={`w-2 h-2 rounded-full ${aiStatus.enabled ? 'bg-mint pulse-glow' : 'bg-amber'}`} />
            {aiStatus.enabled ? 'Gemini live' : 'Gemini setup needed'}
          </div>
          <p className="text-[11px] text-zinc-500 leading-relaxed">
            {aiStatus.enabled ? `${aiStatus.model} · Google AI Studio` : 'Add your Google AI Studio key to unlock the co-pilot.'}
          </p>
        </div>

        {user ? (
          <div className="flex items-center gap-2.5 px-1">
            <Link to={`/u/${user.handle}`} className="flex items-center gap-2.5 min-w-0 flex-1" onClick={() => setMobileOpen(false)}>
              <Avatar name={user.name} color={user.avatarColor} size="md" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                <p className="text-[11px] text-zinc-500 truncate">@{user.handle}</p>
              </div>
            </Link>
            <button onClick={logout} className="p-2 rounded-lg text-zinc-500 hover:text-coral hover:bg-white/5 transition" title="Sign out">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => openAuth('login')}
            className="w-full py-2.5 rounded-xl bg-white/6 hover:bg-white/10 border border-white/10 text-xs font-medium text-white transition"
          >
            Sign in / Create account
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      <div className="ambient-bg" />
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 glass border-r border-white/8 z-40">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 glass border-r border-white/10 overflow-y-auto">
            <button onClick={() => setMobileOpen(false)} className="absolute top-5 right-4 text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex-1 lg:pl-64 min-w-0">
        <header className="sticky top-0 z-30 glass border-b border-white/8 px-4 sm:px-7 py-3.5 flex items-center gap-3">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-xl text-zinc-300 hover:bg-white/5" aria-label="Menu">
            <Menu className="w-5 h-5" />
          </button>

          <form onSubmit={search} className="flex-1 max-w-xl relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sparks, tags, ideas…"
              className="w-full rounded-xl bg-white/5 border border-white/8 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet/50 focus:bg-black/30 transition"
            />
          </form>

          <div className="hidden sm:flex items-center gap-2 text-[11px] text-zinc-400 px-3 py-1.5 rounded-full bg-white/4 border border-white/8">
            <Radio className={`w-3.5 h-3.5 ${live ? 'text-mint pulse-glow' : 'text-zinc-600'}`} />
            {live ? 'Live' : 'Offline'}
          </div>

          {!user && (
            <button onClick={() => openAuth('login')} className="px-4 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-semibold text-white transition">
              Sign in
            </button>
          )}
        </header>

        <main className="px-4 sm:px-7 py-7 max-w-[1440px] mx-auto">
          <Outlet context={{ openComposer }} />
        </main>
      </div>
      <AuthModal />
      <ComposerModal
        open={composerOpen}
        initial={composerInitial}
        onClose={() => setComposerOpen(false)}
        onCreated={refresh}
        onUpdated={refresh}
      />
    </div>
  );
}
