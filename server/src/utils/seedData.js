import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Spark } from '../models/Spark.js';
import { Comment } from '../models/Comment.js';
import { Digest } from '../models/Digest.js';

const PEOPLE = [
  { name: 'Ava Nova', handle: 'avanova', email: 'demo@lumen.app', headline: 'Creative technologist · Web 2.0 enthusiast', bio: 'Collecting strange ideas, remixing them with Gemini, and building tiny corners of the internet.', avatarColor: 'coral' },
  { name: 'Kai Mercer', handle: 'kaimercer', email: 'kai@lumen.app', headline: 'Designer of small futures', bio: 'Interface poet. Obsessed with tactile web experiences and slow software.', avatarColor: 'violet' },
  { name: 'Mira Sol', handle: 'mirasol', email: 'mira@lumen.app', headline: 'Building tools for curious minds', bio: 'Full-stack tinkerer. If it can be forked, it probably will be.', avatarColor: 'mint' },
  { name: 'Theo Vance', handle: 'theovance', email: 'theo@lumen.app', headline: 'Narrative systems & playful AI', bio: 'Writing stories that answer back.', avatarColor: 'amber' },
  { name: 'Juno Park', handle: 'junopark', email: 'juno@lumen.app', headline: 'Researcher of digital gardens', bio: 'Mapping how communities think together online.', avatarColor: 'sky' },
];

const SPARKS = [
  {
    author: 'avanova', title: 'The Internet Should Have More Weather', category: 'Ideas', cover: 'aurora',
    tags: ['web2', 'community', 'atmosphere', 'design'],
    aiGenerated: true, aiHook: 'What if a homepage felt like a place with a climate instead of a feed?',
    body: `Every feed has the same flat weather: endless scroll, identical cards, the same urgent blue dots. But real places have mornings, storms, and quiet afternoons.

Imagine a community space where the interface shifts with the collective mood of what people are making today — warmer light when experiments are playful, softer typography when the conversation turns reflective, a gentle drizzle of ambient particles when a thread gets deep.

Nothing about this needs AI to exist, but Gemini could read the week's Sparks and compose the "forecast" as a short editorial note instead of an engagement metric. The point is not to optimize attention. It's to give a crowd a sense of place.

What would the weather be in your corner of the web today?`,
  },
  {
    author: 'kaimercer', title: 'A Button That Remembers How You Pressed It', category: 'Design', cover: 'ember',
    tags: ['microinteraction', 'tactile', 'ui', 'craft'],
    aiGenerated: false,
    body: `We spend years perfecting the hover state and then treat the click as a binary event. But a press has weight, rhythm, hesitation.

What if a button recorded the last three taps — light, deliberate, impatient — and subtly changed its resistance and release animation to meet you where you are? Not analytics, not personalization for conversion. Just a tiny act of listening.

The web became "Web 2.0" when people stopped being readers and started being participants. Maybe the next step is interfaces that notice *how* we participate, not just *what* we click.

Would you find that charming or unsettling?`,
  },
  {
    author: 'mirasol', title: 'Forkable Notes: Git for Small Ideas', category: 'Code', cover: 'mint',
    tags: ['opensource', 'remix', 'web2', 'collaboration'],
    aiGenerated: true, aiHook: 'Every idea should come with a "Fork this thought" button.',
    body: `Code has pull requests. Ideas usually have a copy-paste and a forgotten tab.

I've been sketching a model where every post in a community is a lightweight branch: you can fork it, keep a visible lineage, and let the original author see how their thought evolved across dozens of descendants. No karma farming, just a living family tree of ideas.

On the backend it's surprisingly simple — a parent pointer, an append-only history, and a graph view. MongoDB's document model fits this beautifully because each Spark can carry its own remix metadata without a warehouse of join tables.

With Gemini, each fork could even generate a one-line "what changed" note so the lineage reads like a conversation rather than a changelog.

Who else wants to build the "git log" for creativity?`,
  },
  {
    author: 'theovance', title: 'A Library Where the Books Talk Back', category: 'Story', cover: 'nebula',
    tags: ['storytelling', 'ai', 'interactive', 'fiction'],
    aiGenerated: true, aiHook: 'Reading becomes a conversation when the margin has a voice.',
    body: `Not a chatbot pretending to be an author. Something quieter: a marginalia companion that only speaks when you leave a note in the margin.

You underline a sentence about a lighthouse and write "why does this feel like a goodbye?" — and a day later, the margin replies with a question, not an answer. Over a week, your annotations become a second story layered over the first, co-written by you, the text, and a model that remembers the shape of your curiosity.

This is Web 2.0's oldest promise finally fulfilled: the reader as contributor, the book as a shared room.

What book would you want to argue with?`,
  },
  {
    author: 'junopark', title: 'Against the Infinite Feed, For the Finite Room', category: 'Culture', cover: 'sunset',
    tags: ['community', 'slowweb', 'design', 'web2'],
    aiGenerated: false,
    body: `Early forums had a number on the wall: "You are viewer #1,402." That number did something important — it made the room feel finite and real.

Infinite feeds removed the walls. When there is always more, nothing feels shared, because nobody is quite sure who else saw the same thing at the same time.

What if communities deliberately capped the number of active conversations per day? Not to manufacture scarcity, but to make it possible for everyone to actually read the same room. A digital town square has to be small enough to fit in one gaze.

I'd love to see an experiment with a "today's 12 Sparks" limit and a shared timestamp everyone can point to.`,
  },
  {
    author: 'avanova', title: 'Gemini as a Campfire, Not an Oracle', category: 'AI Experiments', cover: 'ocean',
    tags: ['ai', 'gemini', 'prompts', 'community'],
    aiGenerated: true, aiHook: 'Design AI features that invite people to talk to each other, not just to the model.',
    body: `Most AI integrations end the conversation: you prompt, it answers, you leave.

I've been trying the opposite. Use Gemini to *seed* collaboration — draft a rough Spark, suggest a remix direction, summarize what a community is arguing about — then hand the ball back to humans. The model should be the campfire, not the lecturer.

Concretely: structured JSON for predictable cards, streaming text for the feeling of thinking together, and a hard rule that every AI output ends with an invitation to a person.

Try asking the co-pilot on any Spark here: "What would make someone disagree with this?" The best answers are the ones that start a thread.`,
  },
  {
    author: 'kaimercer', title: 'Salvaging the Aesthetics of Early Blogs', category: 'Design', cover: 'mono',
    tags: ['blogs', 'web2', 'typography', 'nostalgia'],
    aiGenerated: false,
    body: `Before the template became the feed, personal sites had a distinct voice: a slightly crooked header, a hand-picked font, a sidebar full of links to friends, a "currently listening to" widget that updated at 2 a.m.

We don't need to bring back blinking text. But we could bring back *authorship* — the feeling that a page belongs to a person with tastes, not a brand with a style guide.

Give every member a small corner of the site they can actually decorate: a color, a header line, a personal index of saved Sparks. Lumen does a little of this already, and it's the detail that makes it feel inhabited.`,
  },
  {
    author: 'mirasol', title: 'The "Show Your Work" Badge Nobody Asked For', category: 'Code', cover: 'lime',
    tags: ['opensource', 'learning', 'web2', 'making'],
    aiGenerated: false,
    body: `What if instead of a follower count, profiles displayed a "remix tree": how many people took your idea, bent it, and credited you in the process?

Status would come from being *useful to other makers* rather than being loud. A single Spark that sparks twelve forks says more about a contributor than a thousand likes ever could.

Technically it's one foreign key and a recursive query. Culturally it's a completely different internet.`,
  },
  {
    author: 'theovance', title: 'Six Words That Changed a Design', category: 'Story', cover: 'ember',
    tags: ['feedback', 'craft', 'community', 'writing'],
    aiGenerated: false,
    body: `A designer posted a half-finished screen and wrote only: "It works, but it feels impatient."

Seven people replied with tiny observations — a spinner that jumped, a headline in all caps, a save button that pulsed like a notification. None of them used the word "impatient," yet all of them had found it.

That's the magic of a good community critique: you don't tell someone what to fix, you describe what you felt. The maker does the rest.

Lumen's AI critique is fun, but honestly the comment thread is where the real craft happens.`,
  },
  {
    author: 'junopark', title: 'Digital Gardens Need Seasons', category: 'Science', cover: 'mint',
    tags: ['digitalgarden', 'knowledge', 'systems', 'slowweb'],
    aiGenerated: true, aiHook: 'A garden that never prunes itself stops being a garden and becomes an archive.',
    body: `A digital garden grows through linking, revisiting, and occasionally letting an idea die. Most knowledge tools only support the first two.

What would it look like for a community to mark a Spark as "seasoned" — still readable, no longer trending, gently folded into a collective index? Not deleted, not revived by an algorithm every six months, just respected as a chapter that finished.

Maybe Gemini could write a quarterly "field notes" digest of what the community planted, what took root, and what we decided to let go.`,
  },
  {
    author: 'avanova', title: 'Remix: Weather, But Make It a Shared Calendar', category: 'Ideas', cover: 'sunset',
    tags: ['web2', 'remix', 'community', 'atmosphere'],
    aiGenerated: true, aiHook: 'A fork of "The Internet Should Have More Weather" with a clock attached.',
    body: `Taking Kai and Juno's replies to my weather post: the missing piece is *shared time*.

Instead of a mood forecast, imagine a weekly weather calendar the whole community fills in together. Monday: crisp, lots of code. Wednesday: foggy, long stories. Friday: warm, remix frenzy. Everyone sees the same week unfold, so "remember that stormy Tuesday?" actually means something.

AI could still write the forecast, but the data would come from the room itself — a small, legible ritual instead of an opaque engagement score.

Forked from the original weather Spark. Who wants to add the next season?`,
  },
  {
    author: 'kaimercer', title: 'The Case for a "Done" Celebration', category: 'Culture', cover: 'ocean',
    tags: ['craft', 'ritual', 'community', 'making'],
    aiGenerated: false,
    body: `We celebrate launches and we abandon drafts. Almost nobody celebrates finishing a small thing.

A sketch. A refactor. A sentence you finally got right. Web 2.0 gave us endless drafts and "coming soon" pages, but very little closure.

What if completing a Spark triggered a tiny, quiet ceremony — a date stamp, a one-line reflection, and a single "cheers" from a friend? No streak pressure, no gamified guilt. Just proof that something moved from possible to real.

I'd click that button.`,
  },
];

const COMMENTS = [
  ['The Internet Should Have More Weather', 'kaimercer', 'This is the first feed metaphor in years that made me want to *stay* instead of skim. A shared climate beats a personalized algorithm.'],
  ['The Internet Should Have More Weather', 'junopark', 'Tying this to my finite-room idea: weather only works if everyone is looking at the same sky. Cap the room, then let the climate emerge.'],
  ['The Internet Should Have More Weather', 'mirasol', 'Forked this into a shared calendar version — the clock turned out to be the missing ingredient.'],
  ['A Button That Remembers How You Pressed It', 'avanova', 'Charming, yes — but I would want an off switch. The line between "listens" and "surveils" is one settings panel wide.'],
  ['A Button That Remembers How You Pressed It', 'theovance', 'I love the idea of hesitation as an input. The pause before sending is already a gesture we make constantly.'],
  ['Forkable Notes: Git for Small Ideas', 'junopark', 'A remix tree as the primary reputation signal would completely change how people write. Credit becomes a social graph.'],
  ['Forkable Notes: Git for Small Ideas', 'kaimercer', 'MongoDB document-per-Spark with a parent pointer is such a clean fit. No join-table sprawl, and the lineage renders fast.'],
  ['A Library Where the Books Talk Back', 'mirasol', 'The "question, not an answer" constraint is everything. That single rule keeps it from turning into a spoiler bot.'],
  ['Gemini as a Campfire, Not an Oracle', 'theovance', 'Campfire not oracle is going on my wall. The best AI UX I have used always hands the conversation back to people.'],
  ['Against the Infinite Feed, For the Finite Room', 'avanova', '"Small enough to fit in one gaze" — stealing that phrase for my next project write-up.'],
  ['Remix: Weather, But Make It a Shared Calendar', 'avanova', 'The clock WAS the missing piece. Seeing this fork in my lineage tree genuinely made my day.'],
];

export async function seedDatabase() {
  await Promise.all([User.deleteMany({}), Spark.deleteMany({}), Comment.deleteMany({}), Digest.deleteMany({})]);

  const passwordHash = await bcrypt.hash('demo-password-2026', 10);
  const users = {};
  for (const p of PEOPLE) {
    users[p.handle] = await User.create({ ...p, passwordHash });
  }

  const sparks = {};
  for (let i = 0; i < SPARKS.length; i++) {
    const s = SPARKS[i];
    const parent = s.title.startsWith('Remix:') ? sparks['The Internet Should Have More Weather'] : null;
    // Stagger timestamps so trending/newest sorting looks alive.
    const createdAt = new Date(Date.now() - (SPARKS.length - i) * 3.5 * 3600 * 1000);
    const doc = await Spark.create({
      ...s,
      author: users[s.author]._id,
      remixOf: parent?._id || null,
      likes: [],
      saves: [],
      views: 40 + Math.floor(Math.random() * 260),
      createdAt,
      updatedAt: createdAt,
    });
    sparks[s.title] = doc;
  }

  // Deterministic-ish social graph (likes & saves)
  const handles = Object.keys(users);
  for (const [index, spark] of Object.values(sparks).entries()) {
    spark.likes = handles
      .filter((_, h) => h !== handles[index % handles.length])
      .slice(0, 4 + (index % 3))
      .map((h) => users[h]._id);
    if (index % 3 === 0) spark.saves = [users.avanova._id, users.kaimercer._id].slice(0, 1 + (index % 2));
    await spark.save();
  }

  for (const [title, handle, body] of COMMENTS) {
    await Comment.create({ spark: sparks[title]._id, author: users[handle]._id, body });
  }

  console.log(`[seed] ${PEOPLE.length} makers, ${Object.keys(sparks).length} Sparks, ${COMMENTS.length} comments`);
  console.log('[seed] Demo login: demo@lumen.app / demo-password-2026 (or click "Try the demo")');
}
