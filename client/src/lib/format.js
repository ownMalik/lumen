export const CATEGORIES = ['Ideas', 'Design', 'Code', 'Story', 'Science', 'Culture', 'AI Experiments'];

export const COVERS = [
  { id: 'aurora', label: 'Aurora' },
  { id: 'ember', label: 'Ember' },
  { id: 'nebula', label: 'Nebula' },
  { id: 'mint', label: 'Mint' },
  { id: 'sunset', label: 'Sunset' },
  { id: 'ocean', label: 'Ocean' },
  { id: 'mono', label: 'Mono' },
  { id: 'lime', label: 'Lime' },
];

export const AVATAR_GRADIENTS = {
  violet: 'from-violet-500 to-fuchsia-500',
  coral: 'from-rose-400 to-orange-400',
  mint: 'from-emerald-400 to-teal-500',
  amber: 'from-amber-400 to-rose-400',
  sky: 'from-sky-400 to-indigo-500',
  mono: 'from-zinc-500 to-zinc-400',
};

export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';
}

export function timeAgo(date) {
  const diff = Math.max(0, Date.now() - new Date(date).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function excerpt(text, max = 165) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max).trimEnd()}…` : clean;
}

export function formatNumber(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n ?? 0);
}
