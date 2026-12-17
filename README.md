# YT Lecture Reviser: Frontend

Search inside a YouTube lecture playlist by topic. Paste a playlist link, ingest it, then ask a question and jump straight to the timestamp where it's explained, in an embedded player.

| Repo | Link |
| --- | --- |
| Frontend (this repo) | https://github.com/SouvikBuilds/yt_scrapper_rag_frontend |
| Backend | https://github.com/SouvikBuilds/yt_scrapper_rag_backend |

**Tech:** React 19, Vite, Tailwind CSS v4 and axios.

You need **both** repos running. Set up the backend first.

---

## Table of contents

1. [Prerequisites](#prerequisites)
2. [Backend setup](#backend-setup)
3. [Frontend setup](#frontend-setup)
4. [Using the app](#using-the-app)
5. [Configuration](#configuration)
6. [Project structure](#project-structure)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

- **Node.js 22+** (Vite needs 20.19+): https://nodejs.org
- For the backend: **Python 3.9+**, **ffmpeg**, a **YouTube Data API key**, a **Groq API key**, and **Qdrant** (local via Docker, or Qdrant Cloud). The backend README explains each one.

---

## Backend setup

📖 **Full guide:** [backend README](https://github.com/SouvikBuilds/yt_scrapper_rag_backend#readme). It covers local vs. cloud Qdrant, API keys, changing models, and troubleshooting.

Quick version:

```bash
git clone https://github.com/SouvikBuilds/yt_scrapper_rag_backend.git
cd yt_scrapper_rag_backend
npm install
cp .env.sample .env        # fill in your keys

# Local Qdrant (or use Qdrant Cloud, see the backend README)
docker run -d --name qdrant -p 6333:6333 -p 6334:6334 \
  -v "$(pwd)/qdrant_storage:/qdrant/storage" qdrant/qdrant

npm run dev                # → http://localhost:8000
```

Make sure the backend `.env` has `ORIGIN=http://localhost:5173`. That is this frontend's URL, and the backend only accepts requests from it (CORS).

---

## Frontend setup

```bash
# 1. Clone
git clone https://github.com/SouvikBuilds/yt_scrapper_rag_frontend.git
cd yt_scrapper_rag_frontend

# 2. Install
npm install

# 3. Env file
cp .env.example .env
```

`.env`:

```env
VITE_BACKEND_URL=http://localhost:8000/api/v1
```

Use the backend's port, and keep `/api/v1` at the end.

```bash
# 4. Run
npm run dev        # → http://localhost:5173
```

Other scripts:

```bash
npm run build      # production build → dist/
npm run preview    # serve the production build locally
npm run lint       # oxlint
```

> Vite reads `.env` only at startup/build time. Restart `npm run dev` after changing it.

---

## Using the app

1. **Paste a playlist link.** It must be a public or unlisted playlist and contain `?list=...`.
2. **Click Ingest.** The backend downloads and transcribes every video in the background. The status line shows live progress, e.g. *"Transcribing video 6/25 ... paused for Groq's hourly limit, resuming in ~38 min"*. On Groq's free tier a long playlist can take hours. You can close the tab and come back later: clicking **Ingest** again shows the running job or resumes it.
3. **Type a topic and click Search.** This works for videos that are already done, even while the rest are still ingesting. A playlist ingested earlier can be searched right away, without ingesting again.
4. You get a **short answer** and **result cards**. Click **Play** to jump the player to that moment, or **Open on YouTube**.

The layout is responsive. On screens narrower than 1280px the player sits below the results, and clicking Play scrolls to it.

---

## Configuration

| What | Where |
| --- | --- |
| Backend URL | `VITE_BACKEND_URL` in `.env` |
| API calls (axios instance, ingest/search/status helpers) | `src/api/api.js` |
| Progress polling interval (default 5 s) | `POLL_MS` in `src/components/PlaylistLink.jsx` |
| Player options (autoplay, start time) | `src/components/Video.jsx` |

**Deploying** (Vercel, Netlify, ...): set `VITE_BACKEND_URL` to your deployed backend, e.g. `https://your-api.com/api/v1`, in the host's environment variables, then build. Set the backend's `ORIGIN` to your deployed frontend URL.

Models (Whisper, the answer LLM, embeddings) are configured in the **backend**. See [Using different models](https://github.com/SouvikBuilds/yt_scrapper_rag_backend#using-different-models).

---

## Project structure

```
src/
├── main.jsx
├── App.jsx
├── index.css                  # Tailwind import
├── api/
│   └── api.js                 # axios instance + ingestPlaylist, getIngestStatus, searchTopic
└── components/
    ├── Home.jsx               # page layout + shared state (playlist, results, player)
    ├── Navbar.jsx
    ├── PlaylistLink.jsx       # playlist input, starts ingest, polls progress
    ├── SearchSection.jsx      # topic input, calls search
    ├── Answer.jsx             # AI answer / "not covered"
    ├── ResponseSection.jsx    # result cards with Play buttons
    └── Video.jsx              # embedded YouTube player
```

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "Can't reach the server. Is it running?" | Start the backend, and check that `VITE_BACKEND_URL` uses its port |
| CORS error in the browser console | Backend `ORIGIN` must exactly equal the frontend URL (`http://localhost:5173`, no trailing slash). Restart the backend |
| Requests go to `undefined/ingest` | `.env` is missing or `VITE_BACKEND_URL` is misspelled. Restart `npm run dev` |
| "Invalid playlist link" | Use a playlist URL containing `?list=...` |
| "Topic is not covered in this playlist" | The videos covering it may not be ingested yet, or try different words |
| Ingest stuck at "paused for Groq's hourly limit" | Normal on Groq's free tier. It resumes automatically |

Backend errors (Qdrant, API keys, yt-dlp, ffmpeg) are covered in the [backend troubleshooting section](https://github.com/SouvikBuilds/yt_scrapper_rag_backend#troubleshooting).
