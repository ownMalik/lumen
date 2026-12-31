import { Router } from 'express';
import { User } from '../models/User.js';
import { Spark } from '../models/Spark.js';
import { Comment } from '../models/Comment.js';
import { asyncRoute } from '../middleware/error.js';
import { serializeSparks, AUTHOR_FIELDS } from '../utils/serialize.js';

const router = Router();

router.get('/top', asyncRoute(async (_req, res) => {
  const creators = await User.aggregate([
    {
      $lookup: {
        from: 'sparks',
        localField: '_id',
        foreignField: 'author',
        as: 'sparks',
      },
    },
    {
      $project: {
        name: 1,
        handle: 1,
        avatarColor: 1,
        headline: 1,
        sparkCount: { $size: '$sparks' },
        likes: { $sum: { $map: { input: '$sparks', as: 's', in: { $size: '$$s.likes' } } } },
      },
    },
    { $sort: { likes: -1, sparkCount: -1 } },
    { $limit: 6 },
  ]);
  res.json({
    creators: creators.map((c) => ({
      id: String(c._id),
      name: c.name,
      handle: c.handle,
      avatarColor: c.avatarColor,
      headline: c.headline,
      sparkCount: c.sparkCount,
      likes: c.likes,
    })),
  });
}));

router.get('/:handle', asyncRoute(async (req, res) => {
  const user = await User.findOne({ handle: String(req.params.handle).toLowerCase() });
  if (!user) return res.status(404).json({ error: 'Creator not found.' });

  const [docs, sparkCount, commentCount] = await Promise.all([
    Spark.find({ author: user._id }).populate('author', AUTHOR_FIELDS).sort({ createdAt: -1 }).limit(60).lean(),
    Spark.countDocuments({ author: user._id }),
    Comment.countDocuments({ author: user._id }),
  ]);

  const sparks = await serializeSparks(docs, req.user?._id);
  const likesReceived = sparks.reduce((sum, s) => sum + s.likesCount, 0);
  const remixesReceived = sparks.reduce((sum, s) => sum + s.remixesCount, 0);

  res.json({
    user: user.toJSON(),
    stats: { sparkCount, likesReceived, remixesReceived, commentCount },
    sparks,
  });
}));

export default router;
