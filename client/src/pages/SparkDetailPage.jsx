import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import {
  Heart, Bookmark, GitFork, MessageCircle, Eye, Sparkles, ArrowLeft, Send, Trash2, Pencil, AlertCircle,
} from 'lucide-react';
import Avatar from '../components/Avatar.jsx';
import SparkCard from '../components/SparkCard.jsx';
import SparkAiCopilot from '../components/SparkAiCopilot.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { timeAgo, formatNumber } from '../lib/format.js';

export default function SparkDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { openComposer } = useOutletContext();
  const { user, requireAuth } = useAuth();
  const { toast } = useToast();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentBusy, setCommentBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      setDetail(await api(`/sparks/${id}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const updateSpark = (patch) => setDetail((prev) => prev ? { ...prev, spark: { ...prev.spark, ...patch } } : prev);

  const toggle = (kind) => requireAuth(async () => {
    try {
      const data = await api(`/sparks/${id}/${kind}`, { method: 'POST' });
      updateSpark(kind === 'like' ? { likedByMe: data.liked, likesCount: data.likesCount } : { savedByMe: data.saved, savesCount: data.savesCount });
    } catch (err) {
      toast(err.message, 'error');
    }
  });

  const addComment = () => requireAuth(async () => {
    if (commentText.trim().length < 2) return;
    setCommentBusy(true);
    try {
      const { comment } = await api(`/sparks/${id}/comments`, { method: 'POST', body: { body: commentText } });
      setDetail((prev) => ({ ...prev, comments: [...prev.comments, comment], spark: { ...prev.spark, commentsCount: prev.spark.commentsCount + 1 } }));
      setCommentText('');
      toast('Comment added to the conversation.', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setCommentBusy(false);
    }
  });

  const deleteComment = (commentId) => requireAuth(async () => {
    try {
      await api(`/comments/${commentId}`, { method: 'DELETE' });
      setDetail((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c.id !== commentId),
        spark: { ...prev.spark, commentsCount: Math.max(0, prev.spark.commentsCount - 1) },
      }));
    } catch (err) {
      toast(err.message, 'error');
    }
  });

  if (loading) return (
    <div className="space-y-5">
      <div className="skeleton h-52 rounded-3xl" />
      <div className="skeleton h-10 w-2/3 rounded-xl" />
      <div className="skeleton h-4 w-full rounded" />
      <div className="skeleton h-4 w-5/6 rounded" />
    </div>
  );

  if (error || !detail) return (
    <div className="glass rounded-3xl p-12 text-center">
      <AlertCircle className="w-8 h-8 text-coral mx-auto mb-3" />
      <h2 className="font-serif text-3xl text-white mb-2">Spark not found</h2>
      <p className="text-sm text-zinc-400 mb-6">{error}</p>
      <button onClick={() => navigate('/')} className="px-4 py-2.5 rounded-xl bg-white/8 text-sm text-white">Back to Explore</button>
    </div>
  );

  const { spark, comments, remixes, source } = detail;
  const isOwner = user?.id === spark.author?.id;

  return (
    <div className="space-y-6 animate-fade-up">
      <button onClick={() => navigate(-1)} className="text-xs text-zinc-400 hover:text-white inline-flex items-center gap-1.5 transition">
        <ArrowLeft className="w-3.5 h-3.5" /> Back
      </button>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
        <div className="min-w-0 space-y-6">
          <article className="glass rounded-3xl overflow-hidden">
            <div className={`relative h-48 sm:h-64 cover cover-${spark.cover} cover-orbits`}>
              <div className="absolute inset-0 bg-gradient-to-t from-[#11111b] via-black/10 to-transparent" />
              <div className="absolute top-5 left-5 flex gap-2">
                <span className="px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-black/50 backdrop-blur-md border border-white/15 text-white">{spark.category}</span>
                {spark.aiGenerated && <span className="px-3 py-1 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 bg-black/50 backdrop-blur-md border border-violet/40 text-violet"><Sparkles className="w-3 h-3" /> AI-assisted</span>}
              </div>
              <span className="absolute bottom-2 right-6 font-serif italic text-8xl text-white/20 leading-none">“</span>
            </div>

            <div className="p-6 sm:p-9">
              {source && (
                <Link to={`/spark/${source.id}`} className="inline-flex items-center gap-2 text-[11px] text-mint bg-mint/8 border border-mint/20 rounded-full px-3 py-1.5 mb-5 hover:bg-mint/15 transition">
                  <GitFork className="w-3.5 h-3.5" /> Forked from “{source.title}” by {source.author?.name}
                </Link>
              )}

              <h1 className="font-serif text-4xl sm:text-5xl leading-[1.05] text-white mb-5">{spark.title}</h1>

              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/8">
                <Link to={`/u/${spark.author?.handle}`} className="flex items-center gap-3 group">
                  <Avatar name={spark.author?.name} color={spark.author?.avatarColor} size="md" />
                  <div>
                    <p className="text-sm font-semibold text-white group-hover:text-violet transition">{spark.author?.name}</p>
                    <p className="text-xs text-zinc-500">@{spark.author?.handle} · {timeAgo(spark.createdAt)}</p>
                  </div>
                </Link>
                <div className="flex items-center gap-4 text-xs text-zinc-500">
                  <span className="inline-flex items-center gap-1.5"><Eye className="w-4 h-4" /> {formatNumber(spark.views)}</span>
                  <span className="inline-flex items-center gap-1.5"><MessageCircle className="w-4 h-4" /> {spark.commentsCount}</span>
                  <span className="inline-flex items-center gap-1.5"><GitFork className="w-4 h-4" /> {spark.remixesCount}</span>
                </div>
              </div>

              <div className="py-7 text-[15px] leading-[1.85] text-zinc-200 whitespace-pre-line">
                {spark.body}
              </div>

              {spark.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 pb-6">
                  {spark.tags.map((t) => (
                    <Link key={t} to={`/?tag=${encodeURIComponent(t)}`} className="text-xs px-3 py-1.5 rounded-full bg-white/5 hover:bg-violet/15 border border-white/8 hover:border-violet/30 text-zinc-400 hover:text-violet transition">
                      #{t}
                    </Link>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-5 border-t border-white/8">
                <button onClick={() => toggle('like')} className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition ${spark.likedByMe ? 'bg-coral/15 border-coral/40 text-coral' : 'bg-white/5 border-white/10 text-zinc-300 hover:text-white'}`}>
                  <Heart className={`w-4 h-4 ${spark.likedByMe ? 'fill-current' : ''}`} /> {spark.likesCount} likes
                </button>
                <button onClick={() => toggle('save')} className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition ${spark.savedByMe ? 'bg-amber/15 border-amber/40 text-amber' : 'bg-white/5 border-white/10 text-zinc-300 hover:text-white'}`}>
                  <Bookmark className={`w-4 h-4 ${spark.savedByMe ? 'fill-current' : ''}`} /> {spark.savedByMe ? 'Saved' : 'Save'}
                </button>
                <button
                  onClick={() => requireAuth(() => openComposer({
                    title: `Remix: ${spark.title}`,
                    body: spark.body,
                    tags: spark.tags,
                    category: spark.category,
                    cover: spark.cover,
                    remixOf: spark.id,
                  }))}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border bg-mint/10 border-mint/25 text-mint hover:bg-mint/20 transition"
                >
                  <GitFork className="w-4 h-4" /> Fork manually
                </button>
                {isOwner && (
                  <button
                    onClick={() => openComposer(spark)}
                    className="ml-auto px-3.5 py-2.5 rounded-xl text-xs text-zinc-400 hover:text-white hover:bg-white/5 inline-flex items-center gap-1.5 transition"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                )}
              </div>
            </div>
          </article>

          {/* Comments */}
          <section id="comments" className="glass rounded-3xl p-6 sm:p-8 scroll-mt-24">
            <div className="flex items-center gap-2.5 mb-6">
              <MessageCircle className="w-5 h-5 text-violet" />
              <h2 className="font-serif text-2xl text-white">The conversation</h2>
              <span className="text-xs text-zinc-500 ml-auto">{comments.length} comment{comments.length === 1 ? '' : 's'}</span>
            </div>

            <div className="space-y-4 mb-6">
              {comments.length ? comments.map((c) => (
                <div key={c.id} className="flex gap-3 bg-white/3 rounded-2xl p-4 border border-white/6">
                  <Avatar name={c.author?.name} color={c.author?.avatarColor} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Link to={`/u/${c.author?.handle}`} className="text-xs font-semibold text-white hover:text-violet transition">{c.author?.name}</Link>
                      <span className="text-[11px] text-zinc-500">{timeAgo(c.createdAt)}</span>
                      {user?.id === c.author?.id && (
                        <button onClick={() => deleteComment(c.id)} className="ml-auto text-zinc-600 hover:text-coral transition" title="Delete comment">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">{c.body}</p>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-zinc-500 py-3">No replies yet. Be the first to add to this thought.</p>
              )}
            </div>

            <div className="flex gap-3">
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') addComment(); }}
                placeholder="Add a thought, a question, or a gentle disagreement…"
                className="flex-1 rounded-xl bg-black/30 border border-white/10 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet/60"
              />
              <button
                onClick={addComment}
                disabled={commentBusy || commentText.trim().length < 2}
                className="px-4 rounded-xl bg-gradient-to-r from-violet to-coral text-white disabled:opacity-40 transition"
                aria-label="Post comment"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* Remix lineage */}
          <section id="remix" className="space-y-4 scroll-mt-24">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-white inline-flex items-center gap-2"><GitFork className="w-5 h-5 text-mint" /> Remixes of this Spark</h2>
              <span className="text-xs text-zinc-500">{remixes.length}</span>
            </div>
            {remixes.length ? (
              <div className="grid sm:grid-cols-2 gap-5">
                {remixes.map((r) => <SparkCard key={r.id} spark={r} />)}
              </div>
            ) : (
              <div className="glass rounded-2xl p-6 text-center text-xs text-zinc-400">
                Nobody has forked this yet. Use the <strong className="text-mint">Gemini Remix</strong> panel to start a new branch.
              </div>
            )}
          </section>
        </div>

        <div className="lg:sticky lg:top-24 space-y-5">
          <SparkAiCopilot spark={spark} onRemixCreated={(created) => navigate(`/spark/${created.id}`)} />
          <div className="glass rounded-3xl p-5">
            <p className="text-[11px] uppercase tracking-wider text-zinc-500 mb-2">About Web 2.0 here</p>
            <p className="text-xs text-zinc-400 leading-relaxed">
              This Spark is user-created, discussable, saveable, and forkable with visible lineage. Every remix credits its origin — ideas grow socially instead of disappearing in a feed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
