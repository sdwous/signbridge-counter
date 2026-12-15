import { recognize } from '../lib/core.mjs';

// Vercel serverless adapter. SIGN_SPEAK_API_KEY is set as a project
// environment variable on the host; it is never sent to the browser.
export const config = { api: { bodyParser: { sizeLimit: '40mb' } }, maxDuration: 120 };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    return res.status(200).json(await recognize(body));
  } catch (e) {
    return res.status(e.status || 500).json({ error: e.message, detail: e.detail ?? undefined });
  }
}
