# Lumen ✦

**Where ideas spark, remix, and evolve.**

Lumen is an AI-augmented **Web 2.0 creative community** built with the **MERN stack**, **MongoDB Atlas**, and the **Google AI Studio (Gemini) Interactions API**. Members publish short, vivid posts called *Sparks*, like and save them, discuss them in comment threads, fork them with visible remix lineage, and collaborate with a Gemini co-pilot that helps draft, critique, and remix — without replacing the human conversation.

---

## Why it's Web 2.0

| Web 2.0 principle | How Lumen implements it |
| --- | --- |
| **Users as creators** | JWT accounts, profiles, headlines, bios, avatar colors, and a personal Spark index |
| **Social participation** | Likes, bookmarks, threaded comments, trending / newest / most-loved ranking |
| **Remix & participation culture** | Every Spark carries a `remixOf` parent pointer; detail pages show fork lineage and descendants |
| **Folksonomy** | Community-authored tags, tag cloud, tag/category/search filtering |
| **Real-time web** | Server-Sent Events (`/api/events`) broadcast newly published Sparks to everyone online |
| **Collective intelligence** | `/api/ai/digest` synthesizes what the community is exploring into a cached editorial "Community Pulse" |
| **Rich interactive UI** | React 19 + Vite + Tailwind v4, streaming AI chat, instant toasts, modal composer, responsive dark "midnight atelier" design |

---

## Features

### Community
- **Explore feed** — Trending (recency-weighted engagement score), Newest, and Most Loved sorts; category, tag, and full-text search; pagination.
- **Spark detail** — Full story, author profile, view counter, likes, saves, comments (with delete for own comments), remix lineage ("Forked from…") and a grid of remixes.
- **Manual or AI remixing** — Fork any Spark from the composer, or generate a fresh branch with Gemini and publish it in one click with automatic attribution.
- **Profiles** — Stats for Sparks, likes received, remixes inspired, comments; top-makers leaderboard.
- **Saved collection** — Personal bookmark shelf.
- **One-click demo login** — Instantly sign in as `Ava Nova` (`demo@lumen.app` / `demo-password-2026`) without registering.
- **Live events** — Newly published Sparks appear in a live banner and in real time via SSE.

### Gemini co-pilot (Google AI Studio)
Powered by `@google/genai` using the current **Interactions API** (`client.interactions.create`), structured JSON schemas (`response_format`), `system_instruction`, thinking level, and `stream: true` deltas.

| Endpoint | What it does |
| --- | --- |
| `POST /api/ai/draft` | Turn a rough idea + tone into a publishable Spark (title, body, tags, category, cover, hook) |
| `POST /api/ai/enhance` | Suggest discovery metadata, tags, category, cover, and concrete writing improvements |
| `POST /api/ai/critique` | Score originality / clarity / impact and produce a remix prompt |
| `POST /api/ai/remix` | Generate an attributable remix with a chosen direction |
| `POST /api/ai/chat` | **Streaming** SSE chat grounded in the Spark's text and comments |
| `GET /api/ai/digest` | Community Pulse: cached editorial digest synthesized from trending Sparks |
| `GET /api/ai/status` | Reports whether the API key is configured and which model is active |

All `/api/ai` routes are rate-limited (40 requests / 15 min) and return `503 { code: "AI_NOT_CONFIGURED" }` when no key is set — the rest of Lumen works normally, and the UI shows friendly setup hints plus a local preview digest.

---

## Tech stack

- **MongoDB** (Atlas or local) + **Mongoose 9** — Users, Sparks, Comments, Digests
- **Express 5**, `cors`, `jsonwebtoken`, `bcryptjs`, `express-rate-limit`
- **Google AI Studio** — `@google/genai` Interactions API with JSON-schema structured outputs and streaming
- **React 19**, **React Router 7**, **Vite 8**, **Tailwind CSS 4**, **lucide-react**
- npm workspaces (`server`, `client`)

---

## Getting started

### 1. Prerequisites
- Node.js ≥ 20 and npm
- A **MongoDB Atlas** cluster (free M0 tier works) — or a local `mongod`
- A free **Google AI Studio API key**

### 2. MongoDB Atlas setup
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. **Database Access → Add New Database User**: create a username/password and give it *Read and write to any database*.
3. **Network Access → Add IP Address**: allow your IP (or `0.0.0.0/0` for quick demos).
4. **Connect → Drivers → Node.js**: copy the `mongodb+srv://…` URI and set your password.

### 3. Google AI Studio setup
1. Visit [aistudio.google.com/api-keys](https://aistudio.google.com/api-keys) and create a key.
2. (Optional) Choose another model in `.env` via `GEMINI_MODEL` — `gemini-helium` is the default; `gemini-3.5-flash-lite` is a fast, low-cost option.

### 4. Configure environment
```bash
cp .env.example .env
```
Edit `.env`:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/lumen?retryWrites=true&w=majority
GEMINI_API_KEY=your_actual_google_ai_studio_key
GEMINI_MODEL=gemini-helium
PORT=5050
JWT_SECRET=replace-with-a-long-random-secret-string
CLIENT_ORIGIN=http://localhost:5173
```
> For local development without Atlas, `MONGODB_URI=mongodb://127.0.0.1:27017/lumen` works too (the checked-in `.env` uses this for instant testing).

### 5. Install, seed, and run
```bash
npm install
npm run seed      # 5 makers, 12 curated Sparks, 11 comments
npm run dev       # API on :5050, Vite app on :5173
```
Open **http://localhost:5173** and click **Try the demo account instantly** (or sign in with `demo@lumen.app` / `demo-password-2026`).

### Production build
```bash
npm run check     # builds client + syntax-checks server
npm run build
npm start         # Express serves client/dist and /api on PORT
```

---

## Project structure

```
├── .env.example                 # Atlas + AI Studio template
├── package.json                 # npm workspaces + dev/build/seed/check scripts
├── server/
│   └── src/
│       ├── index.js             # Express app, SSE /api/events, static client in prod
│       ├── config/              # env, MongoDB connection, Gemini Interactions wrapper
│       ├── models/              # User, Spark, Comment, Digest
│       ├── middleware/          # JWT optionalAuth/requireAuth, errors, asyncRoute
│       ├── routes/              # auth, sparks, comments, users, ai
│       ├── utils/               # serializer, SSE events, curated seed data
│       └── scripts/seed.js
└── client/
    ├── index.html
    └── src/
        ├── App.jsx              # Routes
        ├── components/          # Layout, SparkCard, ComposerModal, SparkAiCopilot, RightRail, AuthModal, …
        ├── context/             # AuthContext, ToastContext
        ├── lib/                 # fetch wrapper + streaming SSE client, formatting helpers
        └── pages/               # Explore, Studio, Pulse, Saved, Profile, SparkDetail
```

## API overview

- `POST /api/auth/{register,login,demo}`, `GET /api/auth/me`
- `GET /api/sparks` (`sort=trending|newest|top`, `q`, `tag`, `category`, `author`, `page`, `limit`), `GET /api/sparks/tags`, `GET /api/sparks/saved`
- `POST /api/sparks`, `GET /api/sparks/:id`, `PATCH /api/sparks/:id`, `DELETE /api/sparks/:id`
- `POST /api/sparks/:id/{like,save}`, `GET/POST /api/sparks/:id/comments`, `DELETE /api/comments/:id`
- `GET /api/users/top`, `GET /api/users/:handle`
- `GET /api/ai/{status,digest}`, `POST /api/ai/{draft,enhance,critique,remix,chat,digest/refresh}`
- `GET /api/events` (SSE), `GET /api/health`

---

## Notes
- Never commit `.env` with a real API key or database password (`.gitignore` excludes it).
- If port `5050` is taken (e.g. by other local services), change `PORT` in `.env` and `client/vite.config.js` proxy target together.
- On macOS, port `5000` is commonly occupied by AirTunes/Control Center, which is why Lumen defaults to `5050`.
