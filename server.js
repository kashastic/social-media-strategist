require('dotenv').config();
const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const PDFDocument = require('pdfkit');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const AI_FAST_MODEL = process.env.ANTHROPIC_FAST_MODEL || 'claude-haiku-4-5-20251001';
const AI_STRATEGY_MODEL = process.env.ANTHROPIC_STRATEGY_MODEL || 'claude-sonnet-4-20250514';
const USE_MOCK_AI = process.env.MOCK_AI === '1';

const PDF_THEMES = {
  ocean:    { accent: '#2563EB', accentDim: '#EFF6FF', coverBg: '#0A1628' },
  claude:   { accent: '#CF7452', accentDim: '#FAF0EB', coverBg: '#1A0E09' },
  sunset:   { accent: '#EA580C', accentDim: '#FFF7ED', coverBg: '#1C0800' },
  seaside:  { accent: '#0891B2', accentDim: '#ECFEFF', coverBg: '#071828' },
  lavender: { accent: '#7C3AED', accentDim: '#F5F3FF', coverBg: '#0D0A1E' },
  forest:   { accent: '#16A34A', accentDim: '#F0FDF4', coverBg: '#061410' },
  firework: { accent: '#DC2626', accentDim: '#FFF1F2', coverBg: '#1A0606' },
};
function getTheme(key) { return PDF_THEMES[key] || PDF_THEMES.ocean; }

console.log(USE_MOCK_AI,"check if mocking",process.env.MOCK_AI )

function getClient() {
  if (USE_MOCK_AI) return createMockClient();
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || key === 'your_anthropic_api_key_here') throw new Error('ANTHROPIC_API_KEY not set in .env');
  return new Anthropic({ apiKey: key });
}

const delay = ms => new Promise(r => setTimeout(r, ms));

function createMockClient() {
  return {
    messages: {
      create: async options => {
        const toolName = options.tool_choice?.name;
        if (toolName === 'save_strategy') {
          return { content: [{ type: 'tool_use', name: toolName, input: mockStrategy() }] };
        }
        if (toolName === 'save_hooks') {
          return { content: [{ type: 'tool_use', name: toolName, input: { hooks: mockHooks() } }] };
        }
        if (toolName === 'save_evaluation') {
          return { content: [{ type: 'tool_use', name: toolName, input: mockEvaluation() }] };
        }
        return { content: [{ type: 'text', text: '- Fast opener with visual proof\n- Clear transformation arc\n- Save-worthy tactical breakdowns' }] };
      }
    }
  };
}

function mockStrategy() {
  return {
    summary: 'Build around fast visual proof, repeatable series formats, and simple hooks that make viewers stop scrolling. The strategy prioritizes save-worthy ideas that can be filmed quickly and repeated every week.',
    positioning: 'The practical creator who turns messy niche knowledge into short, useful reels people can act on today.',
    ideas: [
      { num: 1, title: 'The 30-second audit', hook: 'I would fix this before posting another reel.', why: 'It creates immediate stakes and promises a useful teardown.', format: 'Reel', difficulty: 'Easy' },
      { num: 2, title: 'Three mistakes carousel-style reel', hook: 'These 3 mistakes are killing your reach.', why: 'Mistake-led content performs well because viewers look for themselves.', format: 'Reel', difficulty: 'Easy' },
      { num: 3, title: 'Behind the numbers', hook: 'This post looked average, but the saves told a different story.', why: 'It makes performance data feel like a story.', format: 'Screen recording', difficulty: 'Medium' },
      { num: 4, title: 'Copy this format', hook: 'Use this exact structure for your next post.', why: 'Templates are highly saveable and shareable.', format: 'Tutorial', difficulty: 'Medium' },
      { num: 5, title: 'Contrarian lesson', hook: 'Going viral is not the goal. This is.', why: 'A belief flip creates tension and authority.', format: 'Talking head', difficulty: 'Hard' }
    ],
    schedule: [
      { day: 'Monday', time: '7 PM', content: 'Quick audit or teardown', format: 'Reel' },
      { day: 'Wednesday', time: '12 PM', content: 'Template or repeatable framework', format: 'Reel' },
      { day: 'Friday', time: '6 PM', content: 'Mistakes and fixes', format: 'Reel' },
      { day: 'Sunday', time: '9 AM', content: 'Personal lesson or recap', format: 'Reel' }
    ],
    metrics: [
      { label: 'Posts/week', value: '4' },
      { label: 'Best time', value: '7 PM' },
      { label: 'Track', value: 'Saves' },
      { label: '90-day goal', value: '1K followers' }
    ],
    tips: [
      'Open with the result before explaining the method.',
      'Use the same series title for repeatable recognition.',
      'Keep captions specific and ask for saves, not likes.',
      'Review retention after the first 3 seconds every week.'
    ]
  };
}

function mockHooks() {
  return [
    { text: 'I would fix this before posting another reel.', type: 'Direct audit', why: 'It makes the viewer expect a concrete correction.', inspired_by: 'Original' },
    { text: 'Steal this format if you are starting from zero.', type: 'Template promise', why: 'It is useful, specific, and beginner-friendly.', inspired_by: 'Original' },
    { text: 'Your content is not boring. Your first line is.', type: 'Belief flip', why: 'It challenges the viewer and creates tension.', inspired_by: 'Original' },
    { text: 'This took 10 minutes and became my best post.', type: 'Proof hook', why: 'It combines ease with a desirable result.', inspired_by: 'Original' },
    { text: 'Stop guessing what to post. Use this instead.', type: 'Problem solution', why: 'It names a pain and offers relief.', inspired_by: 'Original' },
    { text: 'Here is the posting plan I would follow for 30 days.', type: 'Action plan', why: 'It promises a clear roadmap viewers can save.', inspired_by: 'Original' }
  ];
}

function mockEvaluation() {
  return {
    score: 88,
    grade: 'B+',
    strengths: ['Clear repeatable formats', 'Strong save potential', 'Simple weekly cadence'],
    improvements: ['Add more creator-specific references', 'Test two hook styles per week'],
    verdict: 'A strong, repeatable strategy with enough structure to film quickly.'
  };
}

function cleanText(value, max = 500) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function getMessageText(response) {
  const blocks = response?.content || [];
  const joined = blocks.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
  return joined || blocks[0]?.text || '';
}

function parseWebResults(response) {
  const blocks = response?.content || [];
  const text = blocks.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
  const citations = [];
  const seen = new Set();
  const add = (url, title, snippet) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    citations.push({ url, title: cleanText(title || url, 180), snippet: cleanText(snippet || '', 240) });
  };
  for (const block of blocks) {
    if (block.type === 'text' && Array.isArray(block.citations)) {
      for (const c of block.citations) {
        if (c?.url) add(c.url, c.title, c.cited_text);
      }
    }
    if (block.type === 'web_search_tool_result' && Array.isArray(block.content)) {
      for (const r of block.content) {
        if (r?.type === 'web_search_result' && r.url) add(r.url, r.title, '');
      }
    }
  }
  return { text, citations };
}

function parseJsonObject(text, label) {
  const cleaned = getMessageText({ content: [{ type: 'text', text }] }).replace(/```json|```/g, '').trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) throw new Error(`${label} returned invalid JSON`);
  return JSON.parse(match[0]);
}

function getToolInput(response, toolName, label) {
  const toolUse = response?.content?.find(part => part.type === 'tool_use' && part.name === toolName);
  if (toolUse?.input && typeof toolUse.input === 'object') return toolUse.input;
  return parseJsonObject(getMessageText(response), label);
}

async function createStructuredMessage(client, { model, max_tokens, toolName, description, input_schema, prompt, label }) {
  const response = await client.messages.create({
    model,
    max_tokens,
    tools: [{ name: toolName, description, input_schema }],
    tool_choice: { type: 'tool', name: toolName },
    messages: [{ role: 'user', content: prompt }]
  });
  return getToolInput(response, toolName, label);
}

function normalizeGenerateInput(body = {}) {
  const niche = cleanText(body.niche, 120);
  if (!niche) throw new Error('Enter your niche.');
  return {
    niche,
    platform: cleanText(body.platform, 80) || 'Instagram Reels',
    stage: cleanText(body.stage, 80) || 'just starting (0-500 followers)',
    goal: cleanText(body.goal, 80) || 'grow followers fast',
    extra: cleanText(body.extra, 500),
    inspirationCreators: cleanText(body.inspirationCreators, 300)
  };
}

function filenameSlug(value) {
  return cleanText(value, 120)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'strategy';
}

function ensureHooks(hooks, niche, platform) {
  const validHooks = Array.isArray(hooks) ? hooks.filter(h => h && h.text) : [];
  const fallbackHooks = [
    { text: `I studied what actually grows ${niche} accounts on ${platform}, and this is the pattern nobody talks about.`, type: 'Pattern interrupt', why: 'It creates curiosity and promises a concrete insight.', inspired_by: 'Original' },
    { text: `Stop posting ${niche} content until you fix these 3 things.`, type: 'Contrarian warning', why: 'It uses urgency and specificity to earn the first few seconds.', inspired_by: 'Original' },
    { text: `If I had zero followers in ${niche}, this is exactly what I would post first.`, type: 'Beginner roadmap', why: 'It speaks directly to creators at the starting line.', inspired_by: 'Original' },
    { text: `This one ${niche} content format is doing all the heavy lifting right now.`, type: 'Trend reveal', why: 'It frames the video as timely and useful.', inspired_by: 'Original' },
    { text: `You do not need better ideas. You need a sharper hook.`, type: 'Belief flip', why: 'It challenges a common assumption and sets up a tactical lesson.', inspired_by: 'Original' },
    { text: `Here is the ${platform} strategy I would use for the next 30 days.`, type: 'Action plan', why: 'It promises a simple, practical plan viewers can save.', inspired_by: 'Original' }
  ];
  return [...validHooks, ...fallbackHooks].slice(0, 6);
}

function normalizeEvaluation(evaluation = {}) {
  let score = Number(evaluation.score);
  if (!Number.isFinite(score)) score = 80;
  if (score <= 10) score *= 10;
  score = Math.max(0, Math.min(100, Math.round(score)));
  return {
    score,
    grade: evaluation.grade || (score >= 90 ? 'A' : score >= 80 ? 'B+' : score >= 70 ? 'B' : 'C'),
    strengths: Array.isArray(evaluation.strengths) ? evaluation.strengths.slice(0, 3) : [],
    improvements: Array.isArray(evaluation.improvements) ? evaluation.improvements.slice(0, 2) : [],
    verdict: evaluation.verdict || 'Strong starting strategy with room to sharpen execution.'
  };
}

function addPdfTopRule(doc, W, accent) {
  doc.rect(0, 0, W, 4).fill(accent);
}

function addPdfFooter(doc, W, H) {
  doc.rect(0, H - 32, W, 0.5).fill('#E8E8E8');
  doc.fillColor('#AAAAAA').fontSize(7).font('Helvetica').text('STRATAGIST  ·  Powered by Claude AI', W / 2, H - 20, { align: 'center' });
}

function addStandardPlaybookPages(doc, { W, H, M, CW, niche, platform, goal }, tc) {
  let y = 30;
  const page = title => {
    doc.addPage({ margin: 0 });
    addPdfTopRule(doc, W, tc.accent);
    y = 30;
    doc.fillColor(tc.accent).fontSize(7).font('Helvetica-Bold').text(title, M, y, { charSpace: 1.5 });
    doc.rect(M, y + 14, CW, 0.5).fill('#E0E0E0');
    y += 34;
  };
  const heading = text => {
    if (y > H - 115) page('CONTINUED');
    doc.fillColor('#111111').fontSize(12).font('Helvetica-Bold').text(text, M, y);
    y += 20;
  };
  const bullet = text => {
    if (y > H - 55) page('CONTINUED');
    doc.fontSize(9).font('Helvetica');
    const bH = Math.max(24, doc.heightOfString(text, { width: CW - 18, lineGap: 2 }) + 10);
    doc.rect(M, y + 4, 3, bH - 8).fill(tc.accent);
    doc.fillColor('#334155').fontSize(9).font('Helvetica').text(text, M + 14, y + 3, { width: CW - 18, lineGap: 2 });
    y += bH + 4;
  };
  const formula = (label, text) => {
    if (y > H - 80) page('CONTINUED');
    doc.rect(M, y, CW, 52).fill(tc.accentDim);
    doc.rect(M, y, 3, 52).fill(tc.accent);
    doc.fillColor(tc.accent).fontSize(8).font('Helvetica-Bold').text(label, M + 14, y + 10);
    doc.fillColor('#0F172A').fontSize(9).font('Helvetica').text(text, M + 14, y + 26, { width: CW - 22, lineGap: 2 });
    y += 60;
  };

  page('EVERGREEN CREATOR PLAYBOOK');
  heading('Core operating rules');
  [
    `Make every ${platform} post earn attention in the first 3 seconds: show the result, name the pain, or create a clear open loop.`,
    `Turn ${niche} expertise into repeatable series. A series is easier to remember, easier to batch, and easier for viewers to follow.`,
    `Prioritize saves and shares over likes. Useful frameworks, checklists, mistakes, and templates usually compound better than one-off inspiration.`,
    `Keep the content promise narrow. One reel should solve one problem, explain one idea, or tell one story.`,
    `Use the same visual structure for recurring posts so your audience recognizes the format before they read the caption.`
  ].forEach(bullet);

  heading('Weekly workflow');
  [
    'Monday: review last week\'s retention, saves, shares, and follows per post.',
    'Tuesday: write 10 hooks before choosing topics. The hook decides the angle.',
    'Wednesday: batch film raw clips and talking-head sections while the setup is ready.',
    'Thursday: edit for pace. Cut pauses, add text only where it improves comprehension, and keep the first frame visually clear.',
    'Friday: publish the strongest idea, then reply to comments quickly to extend early engagement.'
  ].forEach(bullet);

  page('HOOK FORMULAS');
  [
    ['MISTAKE', `Stop doing [common ${niche} behavior]. It is costing you [desired result].`],
    ['ZERO-TO-ONE', `If I had to start from zero on ${platform}, I would post this first.`],
    ['PROOF', `This simple change took me from [before] to [after].`],
    ['CONTRARIAN', `Everyone says [common advice]. For ${goal}, do this instead.`],
    ['AUDIT', `I reviewed [example], and these 3 fixes would improve it immediately.`],
    ['TEMPLATE', `Copy this structure for your next ${platform} post.`]
  ].forEach(([label, text]) => formula(label, text));

  page('POSTING CHECKLIST');
  heading('Before publishing');
  [
    'First frame is readable without audio and makes the topic obvious.',
    'Opening line creates curiosity, urgency, proof, or a clear practical promise.',
    'The video has one job. Remove side points that do not serve the main promise.',
    'Caption includes a plain-language summary and a reason to save or comment.',
    'Hashtags are specific enough to describe the niche, audience, and post format.',
    'The post has a follow-up idea ready so a winner can become a series.'
  ].forEach(bullet);

  heading('After publishing');
  [
    'Reply to early comments with useful detail, not generic thanks.',
    'Track 3-second retention, average watch time, saves, shares, follows, and profile visits.',
    'If a post performs, remake the idea with a new hook within 7 days.',
    'If a post fails, diagnose the hook and packaging before blaming the topic.'
  ].forEach(bullet);

  page('REPURPOSING SYSTEM');
  [
    'Turn one strong reel into a carousel: each major point becomes one slide.',
    'Turn one comment into a reply reel when it reveals confusion, objection, or demand.',
    'Turn one high-performing hook into three variations: direct, contrarian, and story-led.',
    'Turn one tutorial into a checklist, then post the checklist as a saveable asset.',
    'Turn one personal story into a lesson post by ending with the repeatable principle.',
    'Keep a swipe file of hooks, first frames, captions, and viewer questions. Review it before every batch session.'
  ].forEach(bullet);

  page('30-DAY EXECUTION PLAN');
  [
    'Week 1: publish broad tests across education, mistakes, story, and template formats.',
    'Week 2: double down on the two formats with the highest saves and watch time.',
    'Week 3: create a named series around the strongest format and post it consistently.',
    'Week 4: package the best-performing ideas into a simple offer, lead magnet, or profile promise.',
    'At the end of 30 days: keep the top 20 percent of formats, rewrite weak hooks, and remove topics that do not attract the right audience.'
  ].forEach(bullet);

  addPdfFooter(doc, W, H);
}

const strategySchema = {
  type: 'object',
  required: ['summary', 'positioning', 'ideas', 'schedule', 'metrics', 'tips'],
  properties: {
    summary: { type: 'string' },
    positioning: { type: 'string' },
    ideas: {
      type: 'array',
      minItems: 5,
      maxItems: 5,
      items: {
        type: 'object',
        required: ['num', 'title', 'hook', 'why', 'format', 'difficulty'],
        properties: {
          num: { type: 'number' },
          title: { type: 'string' },
          hook: { type: 'string' },
          why: { type: 'string' },
          format: { type: 'string' },
          difficulty: { type: 'string' }
        }
      }
    },
    schedule: {
      type: 'array',
      minItems: 4,
      maxItems: 4,
      items: {
        type: 'object',
        required: ['day', 'time', 'content', 'format'],
        properties: {
          day: { type: 'string' },
          time: { type: 'string' },
          content: { type: 'string' },
          format: { type: 'string' }
        }
      }
    },
    metrics: {
      type: 'array',
      minItems: 4,
      maxItems: 4,
      items: {
        type: 'object',
        required: ['label', 'value'],
        properties: {
          label: { type: 'string' },
          value: { type: 'string' }
        }
      }
    },
    tips: { type: 'array', minItems: 4, maxItems: 4, items: { type: 'string' } }
  }
};

const hooksSchema = {
  type: 'object',
  required: ['hooks'],
  properties: {
    hooks: {
      type: 'array',
      minItems: 6,
      maxItems: 6,
      items: {
        type: 'object',
        required: ['text', 'type', 'why', 'inspired_by'],
        properties: {
          text: { type: 'string' },
          type: { type: 'string' },
          why: { type: 'string' },
          inspired_by: { type: 'string' }
        }
      }
    }
  }
};

const evaluationSchema = {
  type: 'object',
  required: ['score', 'grade', 'strengths', 'improvements', 'verdict'],
  properties: {
    score: { type: 'number', minimum: 0, maximum: 100 },
    grade: { type: 'string' },
    strengths: { type: 'array', minItems: 3, maxItems: 3, items: { type: 'string' } },
    improvements: { type: 'array', minItems: 2, maxItems: 2, items: { type: 'string' } },
    verdict: { type: 'string' }
  }
};

app.post('/api/generate', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const emit = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

  try {
    const { niche, platform, stage, goal, extra, inspirationCreators } = normalizeGenerateInput(req.body);
    const client = getClient();

    const webSearchTool = USE_MOCK_AI ? [] : [{ type: 'web_search_20250305', name: 'web_search', max_uses: 5 }];

    // AGENT 1: Research (live web search)
    emit('agent', { id: 1, status: 'running', log: `Researching ${inspirationCreators || 'top creators'} on the open web...` });
    const r1 = await client.messages.create({
      model: AI_FAST_MODEL,
      max_tokens: 3000,
      tools: webSearchTool,
      messages: [{ role: 'user', content: `Research the recent ${platform} content of: ${inspirationCreators || `top ${niche} creators`}. Search the web for specific recent posts, signature hooks, and stylistic patterns. Return 3 short, concrete bullets summarising their approach. No intro text.` }]
    });
    const research = parseWebResults(r1);
    const researchData = research.text;
    emit('agent', { id: 1, status: 'done', log: research.citations.length ? `Patterns identified · ${research.citations.length} sources` : 'Patterns identified' });

    // AGENT 2: Trend Analyst (live web search)
    emit('agent', { id: 2, status: 'running', log: `Searching for viral ${niche} trends on ${platform}...` });
    const r2 = await client.messages.create({
      model: AI_FAST_MODEL,
      max_tokens: 3000,
      tools: webSearchTool,
      messages: [{ role: 'user', content: `What viral content formats are working RIGHT NOW for ${niche} on ${platform}? Search the web for recent posts, trending topics, and what is currently breaking through. Return 3 specific format patterns. One line each. No intro.` }]
    });
    const trend = parseWebResults(r2);
    const trendData = trend.text;
    emit('agent', { id: 2, status: 'done', log: trend.citations.length ? `Trends mapped · ${trend.citations.length} sources` : 'Trends mapped' });

    // AGENT 3: Strategy Builder (main call - use sonnet, one prompt)
    emit('agent', { id: 3, status: 'running', log: 'Building your content strategy...' });
    const strategy = await createStructuredMessage(client, {
      model: AI_STRATEGY_MODEL,
      max_tokens: 1600,
      toolName: 'save_strategy',
      description: 'Save a complete social media strategy as structured data.',
      input_schema: strategySchema,
      label: 'Strategy agent',
      prompt: `Social media strategy. Use the save_strategy tool with complete, punchy, reel-friendly content.
Profile: niche=${niche}, platform=${platform}, stage=${stage}, goal=${goal}${extra ? ', ' + extra : ''}
Creator style: ${researchData.substring(0, 150)}
Trends: ${trendData.substring(0, 150)}

Include exactly 5 content ideas, 4 schedule rows, 4 metrics, and 4 tactical tips.`
    });
    strategy.ideas = Array.isArray(strategy.ideas) ? strategy.ideas : [];
    emit('agent', { id: 3, status: 'done', log: 'Strategy built.' });

    // AGENT 4: Hook Writer
    emit('agent', { id: 4, status: 'running', log: 'Writing viral hooks...' });
    await delay(500);
    const hooksJson = await createStructuredMessage(client, {
      model: AI_FAST_MODEL,
      max_tokens: 400,
      toolName: 'save_hooks',
      description: 'Save viral hooks as structured data.',
      input_schema: hooksSchema,
      label: 'Hook writer',
      prompt: `Write exactly 6 viral hooks for ${niche} on ${platform}. Inspired by style of: ${inspirationCreators || 'top creators'}. The hooks array must contain 6 non-empty objects. Use the save_hooks tool.`
    });
    const hooks = ensureHooks(hooksJson.hooks, niche, platform);
    emit('agent', { id: 4, status: 'done', log: `${hooks.length} hooks ready.` });

    // AGENT 5: Evaluator
    emit('agent', { id: 5, status: 'running', log: 'Scoring your strategy...' });
    await delay(500);
    const evaluation = await createStructuredMessage(client, {
      model: AI_FAST_MODEL,
      max_tokens: 250,
      toolName: 'save_evaluation',
      description: 'Save a strategy score and critique as structured data.',
      input_schema: evaluationSchema,
      label: 'Evaluator',
      prompt: `Score this strategy from 0 to 100 for ${niche} on ${platform}, goal: ${goal}. Ideas: ${strategy.ideas.map(i => i.title).join(', ')}. The score must be an integer percentage, not a 1-10 score. Use the save_evaluation tool.`
    });
    const normalizedEvaluation = normalizeEvaluation(evaluation);
    emit('agent', { id: 5, status: 'done', log: `Score: ${normalizedEvaluation.score}/100` });

    emit('complete', {
      strategy,
      hooks,
      evaluation: normalizedEvaluation,
      sources: { research: research.citations, trends: trend.citations },
      input: { niche, platform, stage, goal, extra, inspirationCreators }
    });

  } catch (err) {
    emit('error', { message: err.message });
  }
  res.end();
});

app.post('/api/pdf', async (req, res) => {
  try {
    const { strategy = {}, evaluation = {}, input = {}, sources = {}, theme: themeKey = 'ocean' } = req.body || {};
    const hooks = Array.isArray(req.body?.hooks) ? req.body.hooks : [];
    const tc = getTheme(themeKey);
    const allSources = [
      ...(Array.isArray(sources.research) ? sources.research : []).map(s => ({ ...s, agent: 'Research' })),
      ...(Array.isArray(sources.trends) ? sources.trends : []).map(s => ({ ...s, agent: 'Trends' }))
    ];
    const niche = cleanText(input.niche, 120) || 'Strategy';
    const platform = cleanText(input.platform, 80) || 'Platform';
    const stage = cleanText(input.stage, 80) || 'Stage';
    const goal = cleanText(input.goal, 80) || 'Goal';
    const inspirationCreators = cleanText(input.inspirationCreators, 300);
    const doc = new PDFDocument({ margin: 0, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="strategy-${filenameSlug(niche)}.pdf"`);
    doc.pipe(res);
    const W = doc.page.width, H = doc.page.height, M = 50, CW = W - M * 2;

    const topRule = () => doc.rect(0, 0, W, 4).fill(tc.accent);
    const secHead = (title, y) => {
      doc.fillColor(tc.accent).fontSize(7).font('Helvetica-Bold').text(title, M, y, { charSpace: 1.5 });
      doc.rect(M, y + 14, CW, 0.5).fill('#E0E0E0');
      return y + 28;
    };

    // ── Cover ──────────────────────────────────────────────────────────────
    doc.rect(0, 0, W, H).fill(tc.coverBg);
    topRule();
    doc.rect(M, 78, 3, 90).fill(tc.accent);
    doc.fillColor(tc.accent).fontSize(8).font('Helvetica-Bold').text('SOCIAL MEDIA STRATEGY', M + 14, 84, { charSpace: 2 });
    doc.fillColor('#FFFFFF').fontSize(34).font('Helvetica-Bold').text('STRATEGY PLAN', M + 14, 102);
    doc.fillColor('#888888').fontSize(11).font('Helvetica').text(`${niche.toUpperCase()}  ·  ${platform.toUpperCase()}`, M + 14, 150);

    doc.rect(M, 174, CW, 0.5).fill('#333333');
    const prows = [['Niche', niche], ['Platform', platform], ['Stage', stage], ['Goal', goal], ...(inspirationCreators ? [['Inspired by', inspirationCreators]] : [])];
    prows.forEach(([k, v], i) => {
      doc.fillColor('#666666').fontSize(8).font('Helvetica').text(k.toUpperCase(), M + 8, 190 + i * 22);
      doc.fillColor('#DDDDDD').fontSize(9).font('Helvetica').text(v, M + 92, 190 + i * 22, { width: CW - 94 });
    });

    const strengths = Array.isArray(evaluation.strengths) ? evaluation.strengths : [];
    if (strengths.length) {
      const strY = 330;
      doc.fillColor('#444444').fontSize(7).font('Helvetica-Bold').text('STRENGTHS', M, strY, { charSpace: 1.5 });
      doc.rect(M, strY + 13, CW, 0.3).fill('#2A2A2A');
      strengths.slice(0, 3).forEach((s, i) => {
        doc.rect(M, strY + 24 + i * 24, 3, 13).fill(tc.accent);
        doc.fillColor('#BBBBBB').fontSize(9).font('Helvetica').text(s, M + 12, strY + 24 + i * 24, { width: CW - 14 });
      });
    }

    const bY = H - 200;
    doc.rect(M, bY, CW, 0.5).fill('#333333');
    doc.fillColor(tc.accent).fontSize(56).font('Helvetica-Bold').text(`${evaluation.score || 0}`, M, bY + 14);
    doc.fillColor('#888888').fontSize(14).font('Helvetica').text('/100', M + 94, bY + 30);
    doc.fillColor('#AAAAAA').fontSize(22).font('Helvetica-Bold').text(evaluation.grade || '', M + 94, bY + 50);
    doc.rect(M, bY + 84, CW, 0.5).fill('#2A2A2A');
    doc.fillColor('#AAAAAA').fontSize(10).font('Helvetica').text(evaluation.verdict || '', M, bY + 94, { width: CW, lineGap: 2 });
    doc.fillColor('#555555').fontSize(8).font('Helvetica').text(
      `Generated ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}  ·  STRATAGIST  ·  Powered by Claude AI`,
      W / 2, H - 24, { align: 'center' }
    );

    // ── Page 2: Positioning + Ideas ────────────────────────────────────────
    doc.addPage({ margin: 0 });
    topRule();
    let y = 30;
    y = secHead('STRATEGIC POSITIONING', y);

    const summaryText = strategy.summary || '';
    doc.fontSize(10).font('Helvetica');
    const sumH = Math.max(46, doc.heightOfString(summaryText, { width: CW - 22, lineGap: 3 }) + 22);
    doc.rect(M, y, CW, sumH).fill('#F8F9FA');
    doc.rect(M, y, 3, sumH).fill(tc.accent);
    doc.fillColor('#1E293B').fontSize(10).font('Helvetica').text(summaryText, M + 14, y + 11, { width: CW - 22, lineGap: 3 });
    y += sumH + 8;

    if (strategy.positioning) {
      const posText = '→  ' + strategy.positioning;
      doc.fontSize(9).font('Helvetica-Bold');
      const posH = doc.heightOfString(posText, { width: CW });
      doc.fillColor(tc.accent).fontSize(9).font('Helvetica-Bold').text(posText, M, y, { width: CW });
      y += posH + 18;
    }

    y = secHead('5 CONTENT IDEAS', y);
    (strategy.ideas || []).forEach((idea, i) => {
      if (y > H - 130) { doc.addPage({ margin: 0 }); topRule(); y = 30; y = secHead('CONTENT IDEAS (CONTINUED)', y); }
      const hookT = `"${idea.hook || ''}"`;
      const whyT = idea.why || '';
      doc.fontSize(9).font('Helvetica');
      const hookH = doc.heightOfString(hookT, { width: CW - 22, lineGap: 2 });
      doc.fontSize(8).font('Helvetica');
      const whyH = doc.heightOfString(whyT, { width: CW - 22, lineGap: 2 });
      const bh = Math.max(92, hookH + whyH + 58);

      doc.rect(M, y, CW, bh).fill(i % 2 === 0 ? tc.accentDim : '#FFFFFF');
      doc.rect(M, y, 3, bh).fill(tc.accent);

      const diff = (idea.difficulty || '').toUpperCase();
      const diffColor = diff === 'EASY' ? '#16A34A' : diff === 'HARD' ? '#DC2626' : '#D97706';
      const tagW = 38;
      doc.rect(M + CW - tagW - 6, y + 8, tagW, 14).fill(diffColor);
      doc.fillColor('#FFFFFF').fontSize(6).font('Helvetica-Bold').text(diff.slice(0, 6), M + CW - tagW - 6, y + 13, { width: tagW, align: 'center' });

      doc.fillColor(tc.accent).fontSize(7).font('Helvetica-Bold').text(`IDEA ${idea.num || i + 1}  ·  ${idea.format || ''}`, M + 14, y + 10, { charSpace: 1 });
      doc.fillColor('#0F172A').fontSize(11).font('Helvetica-Bold').text(idea.title || '', M + 14, y + 25, { width: CW - tagW - 26 });
      doc.fillColor(tc.accent).fontSize(9).font('Helvetica').text(hookT, M + 14, y + 42, { width: CW - 22, lineGap: 2 });
      doc.fillColor('#64748B').fontSize(8).font('Helvetica').text(whyT, M + 14, y + 44 + hookH, { width: CW - 22, lineGap: 2 });
      y += bh + 8;
    });

    // ── Page 3: Viral Hooks ────────────────────────────────────────────────
    doc.addPage({ margin: 0 }); topRule(); y = 30;
    y = secHead('VIRAL HOOKS', y);
    (hooks || []).forEach(h => {
      if (y > H - 110) { doc.addPage({ margin: 0 }); topRule(); y = 30; y = secHead('VIRAL HOOKS (CONTINUED)', y); }
      const hookT = `"${h.text || ''}"`;
      doc.fontSize(12).font('Helvetica-Bold');
      const hookH = doc.heightOfString(hookT, { width: CW - 22 });
      doc.fontSize(8).font('Helvetica');
      const whyH = doc.heightOfString(h.why || '', { width: CW - 22, lineGap: 2 });
      const bh = Math.max(88, hookH + whyH + 46);

      doc.rect(M, y, CW, bh).fill(tc.accentDim);
      doc.rect(M, y, 3, bh).fill(tc.accent);
      doc.fillColor('#0F172A').fontSize(12).font('Helvetica-Bold').text(hookT, M + 14, y + 14, { width: CW - 22 });
      const typeLabel = [h.type, h.inspired_by].filter(Boolean).join('  ·  ').toUpperCase();
      doc.fillColor(tc.accent).fontSize(7).font('Helvetica-Bold').text(typeLabel, M + 14, y + 16 + hookH, { charSpace: 0.8 });
      doc.fillColor('#64748B').fontSize(8).font('Helvetica').text(h.why || '', M + 14, y + 28 + hookH, { width: CW - 22, lineGap: 2 });
      y += bh + 8;
    });

    // ── Page 4: Schedule + Tips ────────────────────────────────────────────
    doc.addPage({ margin: 0 }); topRule(); y = 30;
    y = secHead('WEEKLY SCHEDULE', y);
    (strategy.schedule || []).forEach((r, i) => {
      const rh = 36;
      doc.rect(M, y, CW, rh).fill(i % 2 === 0 ? tc.accentDim : '#FFFFFF');
      doc.rect(M, y, 3, rh).fill(i % 2 === 0 ? tc.accent : '#E2E8F0');
      doc.fillColor(tc.accent).fontSize(10).font('Helvetica-Bold').text(r.day || '', M + 14, y + 12);
      doc.fillColor('#94A3B8').fontSize(8).font('Helvetica').text(r.time || '', M + 104, y + 13);
      doc.fillColor('#334155').fontSize(9).font('Helvetica').text(r.content || '', M + 160, y + 12, { width: CW - 165 });
      y += rh + 2;
    });

    y += 20;
    y = secHead('TACTICAL TIPS', y);
    (strategy.tips || []).forEach(t => {
      if (y > H - 60) { doc.addPage({ margin: 0 }); topRule(); y = 30; }
      doc.fontSize(9).font('Helvetica');
      const tipH = Math.max(26, doc.heightOfString(t, { width: CW - 18, lineGap: 2 }) + 10);
      doc.rect(M, y, 3, tipH).fill(tc.accent);
      doc.fillColor('#0F172A').fontSize(9).font('Helvetica').text(t, M + 14, y + (tipH - 10) / 2, { width: CW - 18, lineGap: 2 });
      y += tipH + 6;
    });

    // ── Sources ────────────────────────────────────────────────────────────
    if (allSources.length) {
      doc.addPage({ margin: 0 }); topRule();
      let sy = 30;
      sy = secHead('SOURCES', sy);
      allSources.forEach((s, i) => {
        if (sy > H - 80) { doc.addPage({ margin: 0 }); topRule(); sy = 30; sy = secHead('SOURCES (CONTINUED)', sy); }
        doc.fontSize(10).font('Helvetica-Bold');
        const titleH = doc.heightOfString(s.title || s.url, { width: CW - 22 });
        const bh = titleH + 44;
        doc.rect(M, sy, CW, bh).fill(i % 2 === 0 ? '#F8F9FA' : '#FFFFFF');
        doc.rect(M, sy, 3, bh).fill(tc.accent);
        doc.fillColor('#94A3B8').fontSize(7).font('Helvetica-Bold').text(`${(s.agent || '').toUpperCase()}  ·  [${i + 1}]`, M + 14, sy + 9, { charSpace: 1 });
        doc.fillColor('#0F172A').fontSize(10).font('Helvetica-Bold').text(s.title || s.url, M + 14, sy + 21, { width: CW - 22 });
        doc.fillColor(tc.accent).fontSize(8).font('Helvetica').text(s.url, M + 14, sy + 22 + titleH, { width: CW - 22, link: s.url, underline: true });
        sy += bh + 8;
      });
      addPdfFooter(doc, W, H);
    }

    addStandardPlaybookPages(doc, { W, H, M, CW, niche, platform, goal }, tc);
    doc.end();
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
});

app.get('/api/status', (req, res) => {
  try { getClient(); res.json({ ok: true }); }
  catch(e) { res.status(500).json({ ok: false, error: e.message }); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════╗');
  console.log('║   STRATAGIST — Social Media Agent    ║');
  console.log(`║   http://localhost:${PORT}                ║`);
  console.log('╚══════════════════════════════════════╝\n');
});
