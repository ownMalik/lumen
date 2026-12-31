import { Comment } from '../models/Comment.js';
import { Spark } from '../models/Spark.js';

export const AUTHOR_FIELDS = 'name handle avatarColor headline';

export async function serializeSparks(docs, viewerId = null) {
  if (!docs?.length) return [];
  const ids = docs.map((d) => d._id);
  const viewer = viewerId ? String(viewerId) : null;

  const [commentCounts, remixCounts] = await Promise.all([
    Comment.aggregate([{ $match: { spark: { $in: ids } } }, { $group: { _id: '$spark', count: { $sum: 1 } } }]),
    Spark.aggregate([{ $match: { remixOf: { $in: ids } } }, { $group: { _id: '$remixOf', count: { $sum: 1 } } }]),
  ]);

  const commentsMap = new Map(commentCounts.map((c) => [String(c._id), c.count]));
  const remixesMap = new Map(remixCounts.map((c) => [String(c._id), c.count]));

  return docs.map((s) => ({
    id: String(s._id),
    title: s.title,
    body: s.body,
    tags: s.tags || [],
    category: s.category,
    cover: s.cover,
    author: s.author && !s.author.handle
      ? { id: String(s.author), name: 'Unknown maker', handle: 'unknown', avatarColor: 'mono', headline: '' }
      : {
          id: String(s.author?._id || ''),
          name: s.author?.name || 'Unknown maker',
          handle: s.author?.handle || 'unknown',
          avatarColor: s.author?.avatarColor || 'violet',
          headline: s.author?.headline || '',
        },
    likesCount: s.likes?.length || 0,
    savesCount: s.saves?.length || 0,
    commentsCount: commentsMap.get(String(s._id)) || 0,
    remixesCount: remixesMap.get(String(s._id)) || 0,
    likedByMe: viewer ? (s.likes || []).some((id) => String(id) === viewer) : false,
    savedByMe: viewer ? (s.saves || []).some((id) => String(id) === viewer) : false,
    remixOf: s.remixOf ? String(s.remixOf) : null,
    aiGenerated: Boolean(s.aiGenerated),
    aiHook: s.aiHook || '',
    views: s.views || 0,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  }));
}
