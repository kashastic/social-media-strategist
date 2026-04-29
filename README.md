# Social Media Strategist Agent

A multi-agent AI system that builds complete social media strategies for content creators. 5 specialized AI agents run in orchestration to research, analyze, and generate a downloadable PDF strategy plan.

![Agent Pipeline](https://img.shields.io/badge/Agents-5-00d4aa?style=flat-square) ![Claude](https://img.shields.io/badge/Powered%20by-Claude%20AI-black?style=flat-square) ![Node](https://img.shields.io/badge/Node.js-18+-green?style=flat-square)

## How It Works

```
Research Agent → Trend Analyst → Strategy Builder → Hook Writer → Evaluator
```

1. **Research Agent** — Analyses patterns from your inspiration creators using Claude's training knowledge
2. **Trend Analyst** — Identifies the top viral patterns in your niche on your platform
3. **Strategy Builder** — Architects a full content strategy with 5 content ideas and a weekly schedule
4. **Hook Writer** — Crafts 6 viral hooks inspired by your chosen creators
5. **Evaluator Agent** — Scores and critiques the strategy, adds improvements

All results export as a professionally designed PDF.

## Setup

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/social-media-strategist.git
cd social-media-strategist
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up your API key
```bash
cp .env.example .env
```
Open `.env` and replace `your_anthropic_api_key_here` with your key from [console.anthropic.com](https://console.anthropic.com).

```
ANTHROPIC_API_KEY=sk-ant-...
PORT=3000
```

### 4. Run the app
```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## For Development (auto-restart on file changes)
```bash
npm run dev
```

## No-Credit Testing
Use mock mode to test the full UI, agent stream, results rendering, and PDF export without calling Anthropic:
```bash
MOCK_AI=1 npm start
```

Run static checks without starting the app:
```bash
npm run check
```

## Getting an Anthropic API Key
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an account or sign in
3. Navigate to API Keys
4. Create a new key and copy it into your `.env` file

## Tech Stack
- **Backend**: Node.js + Express
- **AI**: Anthropic Claude
- **PDF**: PDFKit
- **Frontend**: Vanilla HTML/CSS/JS (no build step needed)

## Notes
- Each strategy generation makes ~5 API calls. Typical cost depends on your Anthropic model pricing and token usage.
- The app does not perform live web search; generated strategies are based on the model's knowledge and your inputs.
- PDF is generated server-side and downloaded directly.

---

Built with Claude AI by Anthropic.
