import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { Spark, CATEGORIES, COVERS } from '../models/Spark.js';
import { Comment } from '../models/Comment.js';
import { Digest } from '../models/Digest.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute } from '../middleware/error.js';
import { aiEnabled, aiModel, generateJSON, streamText, AiUnavailableError } from '../config/gemini.js';
import { serializeSparks, AUTHOR_FIELDS } from '../utils/serialize.js';

const router = Router();

router.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'AI is busy right now. Give it a minute and try again.', code: 'AI_RATE_LIMIT' },
}));

const PERSONA = `You are Lumen's AI co-pilot inside a Web 2.0 creative community called Lumen.
Members publish short, vivid, collaborative posts called "Sparks" and remix each other's ideas.
Voice: warm, sharp, curious, encouraging, never corporate. Prefer concrete imagery over clichés.
Return only schema-conforming JSON when a JSON schema is requested.`;

const CATEGORY_SCHEMA = { type: 'string', enum: CATEGORIES };
const COVER_SCHEMA = { type: 'string', enum: COVERS };
const TAGS_SCHEMA = { type: 'array', items: { type: 'string' }, maxItems: 5 };

const DRAFT_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'A punchy, memorable title under 90 characters.' },
    body: { type: 'string', description: '2 to 4 short paragraphs, vivid and inviting conversation.' },
    tags: { ...TAGS_SCHEMA, description: 'Lowercase kebab-case discovery tags.' },
    category: CATEGORY_SCHEMA,
    cover: COVER_SCHEMA,
    hook: { type: 'string', description: 'One-sentence conversation starter.' },
  },
  required: ['title', 'body', 'tags', 'category', 'cover', 'hook'],
};

const ENHANCE_SCHEMA = {
  type: 'object',
  properties: {
    tags: { ...TAGS_SCHEMA, description: 'Best lowercase kebab-case tags for discovery.' },
    summary: { type: 'string', description: 'A one-sentence crisp summary.' },
    category: CATEGORY_SCHEMA,
    cover: COVER_SCHEMA,
    suggestions: { type: 'array', items: { type: 'string' }, description: '3 short concrete ways to strengthen the post.' },
  },
  required: ['tags', 'summary', 'category', 'cover', 'suggestions'],
};

const CRITIQUE_SCHEMA = {
  type: 'object',
  properties: {
    verdict: { type: 'string', description: 'A two-sentence overall take.' },
    originality: { type: 'integer', description: 'Score 1-10.' },
    clarity: { type: 'integer', description: 'Score 1-10.' },
    impact: { type: 'integer', description: 'Score 1-10.' },
    strengths: { type: 'array', items: { type: 'string' } },
    improvements: { type: 'array', items: { type: 'string' } },
    remixPrompt: { type: 'string', description: 'A specific prompt to remix this Spark into something new.' },
  },
  required: ['verdict', 'originality', 'clarity', 'impact', 'strengths', 'improvements', 'remixPrompt'],
};

const REMIX_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    body: { type: 'string' },
    tags: TAGS_SCHEMA,
    cover: COVER_SCHEMA,
    note: { type: 'string', description: 'One line explaining the twist introduced.' },
  },
  required: ['title', 'body', 'tags', 'cover', 'note'],
};

const DIGEST_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Editorial headline for today in under 70 characters.' },
    summary: { type: 'string', description: '3 to 5 sentences synthesizing what the community is exploring.' },
    themes: { type: 'array', items: { type: 'string' }, description: '3 short theme labels.' },
    highlightIds: { type: 'array', items: { type: 'string' }, description: '1 to 3 Spark IDs from the provided list.' },
  },
  required: ['title', 'summary', 'themes', 'highlightIds'],
};

router.get('/status', (_req, res) => {
  res.json({ enabled: aiEnabled, model: aiModel, provider: 'Google AI Studio' });
});

router.post('/draft', requireAuth, asyncRoute(async (req, res) => {
  const idea = String(req.body?.idea || '').trim();
  if (idea.length < 4 || idea.length > 1200) {
    return res.status(400).json({ error: 'Give the AI a spark of an idea (4–1200 characters).' });
  }
  const tone = String(req.body?.tone || 'curious').slice(0, 40);
  const category = CATEGORIES.includes(req.body?.category) ? req.body.category : 'Any';

  const draft = await generateJSON({
    systemInstruction: PERSONA,
    input: `Turn this rough idea into a publishable Lumen Spark.\nIdea: "${idea}"\nTone: ${tone}\nPreferred category: ${category}\nWrite body with 2–4 short paragraphs and end with an open question to invite remixes.`,
    schema: DRAFT_SCHEMA,
  });
  res.json({ draft });
}));

router.post('/enhance', requireAuth, asyncRoute(async (req, res) => {
  const title = String(req.body?.title || '').trim();
  const body = String(req.body?.body || '').trim();
  if (title.length < 3 || body.length < 10) {
    return res.status(400).json({ error: 'Write a title and a few lines first, then let AI polish the metadata.' });
  }
  const enhancement = await generateJSON({
    systemInstruction: PERSONA,
    input: `Analyze this Spark draft and suggest discovery metadata and improvements.\nTitle: ${title}\nBody: ${body.slice(0, 3500)}`,
    schema: ENHANCE_SCHEMA,
    maxOutputTokens: 1400,
  });
  res.json({ enhancement });
}));

router.post('/critique', requireAuth, asyncRoute(async (req, res) => {
  const doc = await Spark.findById(req.body?.sparkId).lean();
  if (!doc) return res.status(404).json({ error: 'Spark not found.' });
  const comments = await Comment.find({ spark: doc._id }).sort({ createdAt: -1 }).limit(8).lean();

  const critique = await generateJSON({
    systemInstruction: PERSONA,
    input: `Give a constructive, generous critique of this community Spark. Be specific, not generic.\nTitle: ${doc.title}\nBody: ${doc.body.slice(0, 3500)}\nTags: ${(doc.tags || []).join(', ')}\nCategory: ${doc.category}\nRecent community comments: ${comments.map((c) => c.body).join(' | ') || '(none yet)'}`,
    schema: CRITIQUE_SCHEMA,
  });
  res.json({ critique });
}));

router.post('/remix', requireAuth, asyncRoute(async (req, res) => {
  const doc = await Spark.findById(req.body?.sparkId).lean();
  if (!doc) return res.status(404).json({ error: 'Spark not found.' });
  const direction = String(req.body?.direction || 'surprise').trim().slice(0, 200);

  const remix = await generateJSON({
    systemInstruction: PERSONA,
    input: `Remix this Spark into a fresh, attributable new post that keeps the spirit but adds a clear twist.\nDirection: ${direction}\nOriginal title: ${doc.title}\nOriginal body: ${doc.body.slice(0, 3200)}\nOriginal tags: ${(doc.tags || []).join(', ')}`,
    schema: REMIX_SCHEMA,
  });
  res.json({ remix });
}));

// Streaming AI co-pilot chat about a specific Spark.
router.post('/chat', requireAuth, asyncRoute(async (req, res) => {
  const { sparkId, question, history = [] } = req.body || {};
  const doc = await Spark.findById(sparkId).populate('author', AUTHOR_FIELDS).lean();
  if (!doc) return res.status(404).json({ error: 'Spark not found.' });
  const prompt = String(question || '').trim();
  if (!prompt) return res.status(400).json({ error: 'Ask a question first.' });
  if (!aiEnabled) throw new AiUnavailableError();

  const comments = await Comment.find({ spark: doc._id }).sort({ createdAt: 1 }).limit(12).lean();
  const prior = (Array.isArray(history) ? history : [])
    .slice(-6)
    .map((m) => `${m.role === 'assistant' ? 'Co-pilot' : 'Member'}: ${String(m.content || '').slice(0, 400)}`)
    .join('\n');

  const context = `You are discussing one Spark in the Lumen community with a member. Be concise (under 180 words), concrete, and invite further collaboration.
SPARK
Title: ${doc.title}
Author: ${doc.author?.name || 'Unknown'} (@${doc.author?.handle || 'unknown'})
Category: ${doc.category}
Tags: ${(doc.tags || []).join(', ')}
Body: ${doc.body.slice(0, 3200)}
COMMUNITY COMMENTS
${comments.map((c) => `- ${c.body.slice(0, 300)}`).join('\n') || '(none yet)'}
CONVERSATION SO FAR
${prior || '(new conversation)'}
MEMBER QUESTION
${prompt.slice(0, 800)}`;

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  try {
    for await (const chunk of streamText({ systemInstruction: PERSONA, input: context })) {
      res.write(`event: delta\ndata: ${JSON.stringify({ text: chunk })}\n\n`);
    }
    res.write('event: done\ndata: {}\n\n');
  } catch (err) {
    res.write(`event: error\ndata: ${JSON.stringify({ error: err.message })}\n\n`);
  } finally {
    res.end();
  }
}));

// Force the next /digest read to regenerate a fresh editorial digest.
router.post('/digest/refresh', asyncRoute(async (_req, res) => {
  await Digest.deleteMany({ key: 'global' });
  res.json({ ok: true });
}));

// Community Pulse: cached Gemini digest of the trending Sparks.
router.get('/digest', asyncRoute(async (_req, res) => {
  const existing = await Digest.findOne({ key: 'global' }).lean();
  const fresh = existing && Date.now() - new Date(existing.updatedAt).getTime() < 6 * 3600 * 1000;

  if (fresh) {
    const highlights = await Spark.find({ _id: { $in: existing.highlights || [] } })
      .populate('author', AUTHOR_FIELDS)
      .lean();
    return res.json({
      id: String(existing._id),
      title: existing.title,
      summary: existing.summary,
      themes: existing.themes,
      highlights: await serializeSparks(highlights),
      model: existing.model,
      generatedAt: existing.updatedAt,
      fallback: false,
    });
  }

  const docs = await Spark.find().populate('author', AUTHOR_FIELDS).sort({ createdAt: -1 }).limit(16).lean();
  const serialized = await serializeSparks(docs);
  serialized.sort((a, b) => (b.likesCount * 4 + b.commentsCount * 3 + b.remixesCount * 6) - (a.likesCount * 4 + a.commentsCount * 3 + a.remixesCount * 6));
  const top = serialized.slice(0, 12);

  if (!top.length) {
    return res.json({
      title: 'The community is warming up',
      summary: 'Publish the first Spark and the Pulse will synthesize what everyone is exploring.',
      themes: [],
      highlights: [],
      generatedAt: new Date(),
      fallback: true,
    });
  }

  if (!aiEnabled) {
    const tagCounts = new Map();
    for (const s of top) for (const t of s.tags) tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
    const themes = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t);
    return res.json({
      title: 'What the community is sparking',
      summary: `Right now ${top.length} Sparks are circulating across ${themes.length || 'several'} themes${themes.length ? ` — especially ${themes.join(', ')}` : ''}. Add a Google AI Studio key to unlock Gemini's live editorial digest.`,
      themes,
      highlights: top.slice(0, 3),
      generatedAt: new Date(),
      fallback: true,
    });
  }

  const brief = top.map((s) => `[${s.id}] ${s.title} (${s.category}; tags: ${s.tags.join(', ')}; likes: ${s.likesCount}; remixes: ${s.remixesCount}) :: ${s.body.slice(0, 220)}`).join('\n');
  const generated = await generateJSON({
    systemInstruction: PERSONA,
    input: `Write today's editorial "Community Pulse" digest for Lumen from these trending Sparks. Pick 1–3 valid IDs from the list for highlightIds.\n${brief}`,
    schema: DIGEST_SCHEMA,
    maxOutputTokens: 1600,
  });

  const allowed = new Set(top.map((s) => s.id));
  const highlightIds = (generated.highlightIds || []).filter((id) => allowed.has(String(id))).slice(0, 3);
  const saved = await Digest.findOneAndUpdate(
    { key: 'global' },
    {
      title: String(generated.title || 'Community Pulse').slice(0, 140),
      summary: String(generated.summary || '').slice(0, 1600),
      themes: (generated.themes || []).slice(0, 4),
      highlights: highlightIds,
      model: aiModel,
    },
    { upsert: true, new: true }
  );

  res.json({
    id: saved.id,
    title: saved.title,
    summary: saved.summary,
    themes: saved.themes,
    highlights: top.filter((s) => highlightIds.includes(s.id)).slice(0, 3),
    model: aiModel,
    generatedAt: saved.updatedAt,
    fallback: false,
  });
}));

export default router;
