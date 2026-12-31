import { Router } from 'express';
import { Comment } from '../models/Comment.js';
import { Spark } from '../models/Spark.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute } from '../middleware/error.js';
import { AUTHOR_FIELDS } from '../utils/serialize.js';

const router = Router();

function shape(c) {
  return {
    id: String(c._id),
    body: c.body,
    createdAt: c.createdAt,
    author: {
      id: String(c.author?._id || ''),
      name: c.author?.name || 'Unknown',
      handle: c.author?.handle || 'unknown',
      avatarColor: c.author?.avatarColor || 'violet',
    },
  };
}

router.get('/sparks/:id/comments', asyncRoute(async (req, res) => {
  const comments = await Comment.find({ spark: req.params.id })
    .populate('author', AUTHOR_FIELDS)
    .sort({ createdAt: 1 })
    .lean();
  res.json({ comments: comments.map(shape) });
}));

router.post('/sparks/:id/comments', requireAuth, asyncRoute(async (req, res) => {
  const body = String(req.body?.body || '').trim();
  if (body.length < 2 || body.length > 1200) {
    return res.status(400).json({ error: 'Comment must be 2–1200 characters.' });
  }
  if (!(await Spark.exists({ _id: req.params.id }))) {
    return res.status(404).json({ error: 'Spark not found.' });
  }
  const created = await Comment.create({ spark: req.params.id, author: req.user._id, body });
  const populated = await Comment.findById(created._id).populate('author', AUTHOR_FIELDS).lean();
  res.status(201).json({ comment: shape(populated) });
}));

router.delete('/comments/:id', requireAuth, asyncRoute(async (req, res) => {
  const doc = await Comment.findById(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Comment not found.' });
  if (String(doc.author) !== String(req.user._id)) return res.status(403).json({ error: 'You can only delete your own comments.' });
  await doc.deleteOne();
  res.json({ ok: true });
}));

export default router;
