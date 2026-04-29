# Social Media Strategist (STRATAGIST)

A multi-agent AI system that builds complete social media strategies for content creators. Five specialized agents run in sequence to research creator styles, map current trends, build a strategy, write hooks, and grade the result. The output is rendered live in the browser and exported as a designed PDF playbook.

![Agents](https://img.shields.io/badge/Agents-5-e31c1c?style=flat-square) ![Claude](https://img.shields.io/badge/Powered%20by-Claude%20AI-black?style=flat-square) ![Node](https://img.shields.io/badge/Node.js-18+-3c873a?style=flat-square) ![Stack](https://img.shields.io/badge/Stack-Express%20%2B%20PDFKit-1f8acb?style=flat-square)

---

## How it works

```
Research Agent → Trend Analyst → Strategy Builder → Hook Writer → Evaluator
```

| # | Agent | Model | Job |
|---|-------|-------|-----|
| 1 | **Research Agent** | Haiku 4.5 | Extracts the signature hooks and stylistic patterns of the creators you list as inspiration. |
| 2 | **Trend Analyst** | Haiku 4.5 | Identifies viral content formats currently working in your niche on your platform. |
| 3 | **Strategy Builder** | Sonnet 4 | Assembles the full strategy: positioning, 5 content ideas, weekly schedule, KPIs, and tactical tips. |
| 4 | **Hook Writer** | Haiku 4.5 | Writes 6 platform-native hooks inspired by the creators from step 1. |
| 5 | **Evaluator** | Haiku 4.5 | Scores the strategy 0–100, calls out 3 strengths and 2 improvements, and writes a verdict. |

Agents stream status to the UI via Server-Sent Events. The final result renders in-page and can be exported as an A4 PDF.

---

## Setup

### Prerequisites
- Node.js 18 or newer
- An Anthropic API key (`sk-ant-...`) from [console.anthropic.com](https://console.anthropic.com)

### 1. Clone
```bash
git clone https://github.com/kashastic/social-media-strategist.git
cd social-media-strategist
```

### 2. Install
```bash
npm install
```

### 3. Configure
```bash
cp .env.example .env
```
Edit `.env`:
```
ANTHROPIC_API_KEY=sk-ant-...
PORT=3000
MOCK_AI=0
```

### 4. Run
```bash
npm start
```
Open [http://localhost:3000](http://localhost:3000).

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start the production server. |
| `npm run dev` | Start with `nodemon` for auto-restart on file changes. |
| `npm run check` | Static checks: validates `server.js` syntax and the inline browser script in `public/index.html`. No server start, no API calls. |

---

## Environment variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `ANTHROPIC_API_KEY` | — | Required unless `MOCK_AI=1`. |
| `PORT` | `3000` | HTTP port. |
| `MOCK_AI` | `0` | Set to `1` to skip Anthropic calls and use built-in mock responses. Useful for UI work and demos with zero API spend. |
| `ANTHROPIC_FAST_MODEL` | `claude-haiku-4-5-20251001` | Model used by Research, Trend, Hook, and Evaluator agents. |
| `ANTHROPIC_STRATEGY_MODEL` | `claude-sonnet-4-20250514` | Model used by the Strategy Builder. |

---

## API

All endpoints are mounted by [server.js](server.js).

### `POST /api/generate`
Streams agent progress as Server-Sent Events.

**Request body:**
```json
{
  "niche": "fitness for busy professionals",
  "platform": "Instagram Reels",
  "stage": "just starting (0-500 followers)",
  "goal": "grow followers fast",
  "extra": "I prefer talking-head format",
  "inspirationCreators": "Alex Hormozi, Dan Go"
}
```
Only `niche` is required. The rest fall back to sensible defaults.

**Events emitted:**
- `agent` — `{ id: 1..5, status: 'running' | 'done', log: string }`
- `complete` — final payload `{ strategy, hooks, evaluation, input }`
- `error` — `{ message }`

### `POST /api/pdf`
Body is the `complete` payload from `/api/generate`. Streams back an A4 PDF (`application/pdf`) with cover, strategy, ideas, hooks, schedule, tips, and an evergreen creator playbook.

### `GET /api/status`
Returns `{ ok: true }` if the API key is configured (or mock mode is active), otherwise `{ ok: false, error }`.

---

## Mock mode

```bash
MOCK_AI=1 npm start
```
All agents return curated sample data instantly. Use this to:
- Develop or screenshot the UI without burning credits.
- Verify the SSE pipeline and PDF export end-to-end.
- Demo the app offline.

---

## Project structure

```
.
├── server.js              # Express server, agent orchestration, PDF generation
├── public/
│   └── index.html         # Single-file UI (HTML + inline CSS + inline JS)
├── scripts/
│   └── check.js           # Static syntax checks for server + browser script
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

No build step. No frontend framework. The entire UI is one HTML file.

---

## Tech stack

- **Backend:** Node.js, Express
- **AI:** Anthropic Claude (Haiku 4.5 + Sonnet 4) via the official `@anthropic-ai/sdk`, using **structured tool-use** for guaranteed-shape outputs
- **PDF:** PDFKit, generated server-side and streamed back
- **Streaming:** Server-Sent Events for live agent progress
- **Frontend:** Vanilla HTML/CSS/JS — Bebas Neue, Space Grotesk, JetBrains Mono

---

## Cost & behavior notes

- A single strategy generation makes ~5 API calls. Actual cost depends on model pricing and token usage; expect well under a cent per run with the defaults.
- The app does not perform live web search. Strategies use the model's training knowledge plus your inputs.
- Tool-use schemas (`save_strategy`, `save_hooks`, `save_evaluation`) constrain Claude's output shape so the UI never has to repair malformed JSON. Fallback hooks and a normalized evaluation are added defensively in case a model returns an empty or out-of-range value.

---

## Troubleshooting

| Symptom | Likely cause |
|---------|--------------|
| `ANTHROPIC_API_KEY not set in .env` | `.env` missing or still has the placeholder. Either fill it in or run with `MOCK_AI=1`. |
| Page loads but agents hang | Check `GET /api/status`. If it returns `ok: false`, fix the env var. |
| PDF export fails | Inspect the server log; usually a transient network error to Anthropic mid-stream. Re-run generation. |

---

## License

No license declared. All rights reserved by the author.

---

Built with Claude AI by Anthropic.
