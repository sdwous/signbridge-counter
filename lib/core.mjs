// Shared SignBridge core: used by server.mjs (local/Node host) and api/*.js
// (Vercel serverless). The Sign-Speak API key is read from the server
// environment only and never reaches the browser.
export const MODELS = ['iris.5.glimpse', 'iris.5.glance', 'iris.5.view', 'iris.5.gaze'];
export const DEFAULT_MODEL = 'iris.5.gaze';

export function normalizePrediction(data) {
  // Documented shape: { prediction: [[{prediction|text, timestamp_start_sec, timestamp_end_sec, confidence}], ...] }
  // Tolerate flat variants so a docs change on Dec 16 does not break the demo.
  const raw = data?.prediction ?? data?.predictions ?? data?.result ?? [];
  const flat = [];
  const walk = (v) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (v && typeof v === 'object') {
      const text = v.prediction ?? v.text ?? v.transcript;
      if (typeof text === 'string' && text.trim()) flat.push({
        text: text.trim(),
        start: v.timestamp_start_sec ?? v.start ?? null,
        end: v.timestamp_end_sec ?? v.end ?? null,
        // Docs: confidence is log base-e; EXP() recovers 0..1.
        confidence: typeof v.confidence === 'number' ? Math.min(1, Math.exp(v.confidence)) : null,
      });
    } else if (typeof v === 'string' && v.trim()) flat.push({ text: v.trim(), start: null, end: null, confidence: null });
  };
  walk(raw);
  if (!flat.length && typeof data?.text === 'string') flat.push({ text: data.text, start: null, end: null, confidence: null });
  return flat;
}

export function extractIntent(text) {
  const t = ` ${String(text).toLowerCase()} `;
  const rules = [
    ['emergency', /\b(help|emergency|pain|hurt|bleeding|dizzy|chest|allergic|allergy)\b/],
    ['prescription', /\b(prescription|refill|medicine|medication|pharmacy|pills?)\b/],
    ['appointment', /\b(appointment|schedule|reschedule|doctor|visit|check.?in)\b/],
    ['payment', /\b(pay|payment|bill|insurance|cost|price)\b/],
    ['directions', /\b(where|bathroom|restroom|exit|room|floor)\b/],
  ];
  for (const [intent, re] of rules) if (re.test(t)) return intent;
  return 'general';
}

const DEMO_LINES = [
  'Hello, I have an appointment at ten o clock.',
  'I need a refill for my prescription, please.',
  'Where is the waiting room?',
];
let demoIdx = 0;

export function health() {
  return { ok: true, mode: process.env.SIGN_SPEAK_API_KEY ? 'live' : 'demo', models: MODELS };
}

export async function recognize({ payload, model, hint } = {}) {
  const chosen = MODELS.includes(model) ? model : DEFAULT_MODEL;
  const apiKey = process.env.SIGN_SPEAK_API_KEY || '';
  if (!apiKey) {
    const text = DEMO_LINES[demoIdx++ % DEMO_LINES.length];
    return { mode: 'demo', model: chosen, regions: [{ text, start: 0, end: 3.2, confidence: 0.94 }], intent: extractIntent(text),
      note: 'DEMO MODE: no SIGN_SPEAK_API_KEY set. Caption is simulated; workflow, UI and intent routing are real.' };
  }
  if (!payload) throw Object.assign(new Error('Missing base64 video payload.'), { status: 400 });
  const apiUrl = process.env.SIGN_SPEAK_API_URL || 'https://api.sign-speak.com/recognize-sign';
  const res = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'X-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ payload, request_class: 'BLOCKING', model: chosen, single_recognition_mode: true, ...(hint ? { hint } : {}) }),
    signal: AbortSignal.timeout(120_000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(`Sign-Speak API ${res.status}`), { status: 502, detail: data });
  const regions = normalizePrediction(data);
  return { mode: 'live', model: chosen, regions, intent: extractIntent(regions.map(r => r.text).join(' ')), feedback_id: data.feedback_id ?? null };
}
