import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Bookmark, GitFork, Sparkles } from 'lucide-react';
import Avatar from './Avatar.jsx';
import { excerpt, timeAgo, formatNumber } from '../lib/format.js';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { useState } from 'react';

export default function SparkCard({ spark, onUpdate }) {
  const { requireAuth } = useAuth();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const toggle = (kind, e) => {
    e.preventDefault();
    e.stopPropagation();
    requireAuth(async () => {
      if (busy) return;
      setBusy(true);
      try {
        const data = await api(`/sparks/${spark.id}/${kind}`, { method: 'POST' });
        onUpdate?.(spark.id, kind === 'like'
          ? { likedByMe: data.liked, likesCount: data.likesCount }
          : { savedByMe: data.saved, savesCount: data.savesCount });
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        setBusy(false);
      }
    });
  };

  return (
    <article className="group glass rounded-3xl overflow-hidden card-hover flex flex-col">
      <Link to={`/spark/${spark.id}`} className="block relative h-36 cover cover-orbits" data-cover={spark.cover}>
        <div className={`absolute inset-0 cover cover-${spark.cover} cover-orbits`} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#11111b] via-transparent to-black/10" />
        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-black/45 backdrop-blur-md border border-white/15 text-white">
            {spark.category}
          </span>
          {spark.aiGenerated && (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 bg-black/45 backdrop-blur-md border border-violet/40 text-violet">
              <Sparkles className="w-3 h-3" /> AI-assisted
            </span>
          )}
        </div>
        {spark.remixOf && (
          <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full text-[10px] font-medium bg-black/45 backdrop-blur-md border border-mint/35 text-mint inline-flex items-center gap-1">
            <GitFork className="w-3 h-3" /> Remix
          </span>
        )}
        <span className="absolute bottom-3 right-3.5 text-6xl font-serif italic text-white/25 leading-none select-none group-hover:scale-110 transition-transform duration-500">“</span>
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <Link to={`/spark/${spark.id}`}>
          <h3 className="font-serif text-[26px] leading-[1.12] text-white group-hover:text-violet transition-colors mb-2.5 line-clamp-2">
            {spark.title}
          </h3>
        </Link>
        <p className="text-[13px] leading-relaxed text-zinc-400 line-clamp-3 mb-4 flex-1">
          {excerpt(spark.body, 185)}
        </p>

        {spark.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {spark.tags.slice(0, 3).map((tag) => (
              <Link
                key={tag}
                to={`/?tag=${encodeURIComponent(tag)}`}
                className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-violet/15 border border-white/8 hover:border-violet/30 text-zinc-400 hover:text-violet transition"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        <div className="border-t border-white/8 pt-3.5 flex items-center justify-between gap-2">
          <Link to={`/u/${spark.author?.handle}`} className="flex items-center gap-2.5 min-w-0 group/author">
            <Avatar name={spark.author?.name} color={spark.author?.avatarColor} size="sm" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-zinc-200 truncate group-hover/author:text-violet transition">
                {spark.author?.name}
              </p>
              <p className="text-[10px] text-zinc-500">{timeAgo(spark.createdAt)}</p>
            </div>
          </Link>

          <div className="flex items-center gap-0.5 text-zinc-500">
            <ActionBtn
              icon={Heart}
              count={spark.likesCount}
              active={spark.likedByMe}
              activeClass="text-coral"
              title="Like"
              onClick={(e) => toggle('like', e)}
            />
            <Link to={`/spark/${spark.id}#comments`} className="flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-white/6 hover:text-zinc-200 transition" title="Comments">
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="text-[11px]">{formatNumber(spark.commentsCount)}</span>
            </Link>
            <Link to={`/spark/${spark.id}#remix`} className="flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-white/6 hover:text-mint transition" title="Remixes">
              <GitFork className="w-3.5 h-3.5" />
              <span className="text-[11px]">{formatNumber(spark.remixesCount)}</span>
            </Link>
            <ActionBtn
              icon={Bookmark}
              count={null}
              active={spark.savedByMe}
              activeClass="text-amber"
              title="Save"
              onClick={(e) => toggle('save', e)}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

function ActionBtn({ icon: Icon, count, active, activeClass, title, onClick }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex items-center gap-1 px-2 py-1.5 rounded-lg transition ${active ? `${activeClass} bg-white/6` : 'hover:bg-white/6 hover:text-zinc-200'}`}
    >
      <Icon className={`w-3.5 h-3.5 ${active ? 'fill-current' : ''}`} />
      {count !== null && <span className="text-[11px]">{formatNumber(count)}</span>}
    </button>
  );
}
