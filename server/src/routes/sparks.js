import { Router } from 'express';
import { Spark, CATEGORIES, COVERS } from '../models/Spark.js';
import { Comment } from '../models/Comment.js';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute } from '../middleware/error.js';
import { serializeSparks, AUTHOR_FIELDS } from '../utils/serialize.js';
import { broadcast } from '../utils/events.js';

const router = Router();

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  return [...new Set(
    tags
      .map((t) => String(t).trim().toLowerCase().replace(/^#/, '').replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-'))
      .filter((t) => t.length >= 2 && t.length <= 28)
  )].slice(0, 6);
}

function validatePayload(body) {
  const title = String(body?.title || '').trim();
  const text = String(body?.body || '').trim();
  if (title.length < 3 || title.length > 140) return { error: 'Title must be 3–140 characters.' };
  if (text.length < 10 || text.length > 6000) return { error: 'Body must be 10–6000 characters.' };
  const category = CATEGORIES.includes(body.category) ? body.category : 'Ideas';
  const cover = COVERS.includes(body.cover) ? body.cover : 'aurora';
  return {
    data: {
      title,
      body: text,
      category,
      cover,
      tags: normalizeTags(body.tags),
      aiGenerated: Boolean(body.aiGenerated),
      aiHook: String(body.aiHook || '').slice(0, 200),
      remixOf: body.remixOf || null,
    },
  };
}

function trendScore(s) {
  const ageHours = Math.max(0.5, (Date.now() - new Date(s.createdAt).getTime()) / 3600000);
  return (s.likesCount * 4 + s.commentsCount * 3 + s.remixesCount * 6 + s.views * 0.05) / Math.pow(ageHours + 2, 0.65);
}

router.get('/tags', asyncRoute(async (_req, res) => {
  const tags = await Spark.aggregate([
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: 24 },
  ]);
  res.json({ tags: tags.map((t) => ({ name: t._id, count: t.count })) });
}));

router.get('/saved', requireAuth, asyncRoute(async (req, res) => {
  const docs = await Spark.find({ saves: req.user._id })
    .populate('author', AUTHOR_FIELDS)
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  res.json({ sparks: await serializeSparks(docs, req.user._id) });
}));

router.get('/', asyncRoute(async (req, res) => {
  const { q, tag, category, author, sort = 'trending', page = '1', limit = '12' } = req.query;
  const filter = {};

  if (q?.trim()) {
    const rx = new RegExp(escapeRegex(String(q).trim()), 'i');
    filter.$or = [{ title: rx }, { body: rx }, { tags: rx }];
  }
  if (tag) filter.tags = String(tag).toLowerCase();
  if (category && CATEGORIES.includes(category)) filter.category = category;
  if (author) {
    const user = await User.findOne({ handle: String(author).toLowerCase() }).select('_id');
    if (!user) return res.json({ sparks: [], total: 0, page: 1, pages: 1 });
    filter.author = user._id;
  }

  const docs = await Spark.find(filter)
    .populate('author', AUTHOR_FIELDS)
    .sort({ createdAt: -1 })
    .limit(300)
    .lean();

  let items = await serializeSparks(docs, req.user?._id);
  if (sort === 'trending') items.sort((a, b) => trendScore(b) - trendScore(a));
  if (sort === 'top') items.sort((a, b) => b.likesCount - a.likesCount || b.remixesCount - a.remixesCount);

  const perPage = Math.min(48, Math.max(1, Number(limit) || 12));
  const currentPage = Math.max(1, Number(page) || 1);
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  res.json({
    sparks: items.slice((currentPage - 1) * perPage, currentPage * perPage),
    total,
    page: currentPage,
    pages,
  });
}));

router.get('/:id', asyncRoute(async (req, res) => {
  const doc = await Spark.findById(req.params.id).populate('author', AUTHOR_FIELDS).lean();
  if (!doc) return res.status(404).json({ error: 'Spark not found.' });
  await Spark.updateOne({ _id: doc._id }, { $inc: { views: 1 } });
  doc.views = (doc.views || 0) + 1;

  const [spark] = await serializeSparks([doc], req.user?._id);
  const [comments, remixes] = await Promise.all([
    Comment.find({ spark: doc._id }).populate('author', AUTHOR_FIELDS).sort({ createdAt: 1 }).lean(),
    Spark.find({ remixOf: doc._id }).populate('author', AUTHOR_FIELDS).sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  const source = doc.remixOf
    ? await Spark.findById(doc.remixOf).populate('author', AUTHOR_FIELDS).lean()
    : null;

  res.json({
    spark,
    comments: comments.map((c) => ({
      id: String(c._id),
      body: c.body,
      createdAt: c.createdAt,
      author: { id: String(c.author?._id || ''), name: c.author?.name || 'Unknown', handle: c.author?.handle || 'unknown', avatarColor: c.author?.avatarColor || 'violet' },
    })),
    remixes: await serializeSparks(remixes, req.user?._id),
    source: source ? (await serializeSparks([source], req.user?._id))[0] : null,
  });
}));

router.post('/', requireAuth, asyncRoute(async (req, res) => {
  const { error, data } = validatePayload(req.body);
  if (error) return res.status(400).json({ error });

  if (data.remixOf) {
    const parent = await Spark.findById(data.remixOf).select('_id');
    if (!parent) return res.status(400).json({ error: 'The Spark you are remixing no longer exists.' });
  }

  const created = await Spark.create({ ...data, author: req.user._id });
  const populated = await Spark.findById(created._id).populate('author', AUTHOR_FIELDS).lean();
  const [spark] = await serializeSparks([populated], req.user._id);
  broadcast('spark:created', { spark });
  res.status(201).json({ spark });
}));

router.patch('/:id', requireAuth, asyncRoute(async (req, res) => {
  const doc = await Spark.findById(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Spark not found.' });
  if (String(doc.author) !== String(req.user._id)) return res.status(403).json({ error: 'You can only edit your own Sparks.' });

  const { error, data } = validatePayload({ ...doc.toObject(), ...req.body });
  if (error) return res.status(400).json({ error });
  Object.assign(doc, { ...data, remixOf: doc.remixOf });
  await doc.save();
  const populated = await Spark.findById(doc._id).populate('author', AUTHOR_FIELDS).lean();
  const [spark] = await serializeSparks([populated], req.user._id);
  res.json({ spark });
}));

router.delete('/:id', requireAuth, asyncRoute(async (req, res) => {
  const doc = await Spark.findById(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Spark not found.' });
  if (String(doc.author) !== String(req.user._id)) return res.status(403).json({ error: 'You can only delete your own Sparks.' });
  await Promise.all([
    doc.deleteOne(),
    Comment.deleteMany({ spark: doc._id }),
    Spark.updateMany({ remixOf: doc._id }, { $set: { remixOf: null } }),
  ]);
  res.json({ ok: true });
}));

router.post('/:id/like', requireAuth, asyncRoute(async (req, res) => {
  const doc = await Spark.findById(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Spark not found.' });
  const me = req.user._id;
  const liked = doc.likes.some((id) => String(id) === String(me));
  await Spark.updateOne({ _id: doc._id }, liked ? { $pull: { likes: me } } : { $addToSet: { likes: me } });
  const updated = await Spark.findById(doc._id).select('likes').lean();
  res.json({ likesCount: updated.likes.length, liked: !liked });
}));

router.post('/:id/save', requireAuth, asyncRoute(async (req, res) => {
  const doc = await Spark.findById(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Spark not found.' });
  const me = req.user._id;
  const saved = doc.saves.some((id) => String(id) === String(me));
  await Spark.updateOne({ _id: doc._id }, saved ? { $pull: { saves: me } } : { $addToSet: { saves: me } });
  const updated = await Spark.findById(doc._id).select('saves').lean();
  res.json({ savesCount: updated.saves.length, saved: !saved });
}));

export default router;
