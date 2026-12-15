import assert from 'node:assert';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
process.env.PORT = '0';
const { server, normalizePrediction, extractIntent } = await import('../server.mjs');
await new Promise(r => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;
try {
  const health = await (await fetch(base + '/api/health')).json();
  assert.equal(health.ok, true); assert.ok(health.models.includes('iris.5.gaze'));
  const home = await (await fetch(base + '/')).text();
  assert.match(home, /SignBridge Counter/);
  const demo = await (await fetch(base + '/api/recognize', { method: 'POST',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'iris.5.gaze' }) })).json();
  assert.ok(demo.regions[0].text.length > 5, 'demo caption present');
  assert.ok(['appointment', 'prescription', 'directions'].includes(demo.intent));
  // Documented IRIS shape incl. log-confidence
  const regions = normalizePrediction({ prediction: [[{ prediction: 'I need help', timestamp_start_sec: 0, timestamp_end_sec: 2, confidence: Math.log(0.9) }]] });
  assert.equal(regions[0].text, 'I need help'); assert.ok(Math.abs(regions[0].confidence - 0.9) < 1e-9);
  assert.equal(extractIntent('I need a prescription refill'), 'prescription');
  assert.equal(extractIntent('chest pain, help'), 'emergency');

  // Confirm-before-speak gate is wired in the UI (speak/ticket stay disabled).
  const appJs = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.match(appJs, /gated until customer confirms/);
  assert.match(appJs, /fetch\('api\/recognize'/);
  // LIVE path against a local Sign-Speak stub: header, payload shape, normalize.
  let seen = null;
  const stub = http.createServer((req, res) => { let b=''; req.on('data',c=>b+=c); req.on('end',()=>{
    seen = { key: req.headers['x-api-key'], body: JSON.parse(b) };
    res.writeHead(200, {'Content-Type':'application/json'});
    res.end(JSON.stringify({ prediction: [[{ prediction:'I need a prescription refill', timestamp_start_sec:0, timestamp_end_sec:2, confidence: Math.log(0.87) }]], feedback_id:'fb-test' }));
  });});
  await new Promise(r => stub.listen(0, r));
  process.env.SIGN_SPEAK_API_KEY = 'test-key-not-real';
  process.env.SIGN_SPEAK_API_URL = `http://127.0.0.1:${stub.address().port}/recognize-sign`;
  try {
    const { recognize } = await import('../lib/core.mjs');
    const live = await recognize({ payload: 'AAAA', model: 'iris.5.glance', hint: 'counter' });
    assert.equal(live.mode, 'live'); assert.equal(live.intent, 'prescription');
    assert.ok(Math.abs(live.regions[0].confidence - 0.87) < 1e-9);
    assert.equal(seen.key, 'test-key-not-real');
    assert.equal(seen.body.request_class, 'BLOCKING');
    assert.equal(seen.body.single_recognition_mode, true);
    assert.equal(seen.body.model, 'iris.5.glance');
    await assert.rejects(() => recognize({ model: 'iris.5.gaze' }), /Missing base64/);
  } finally { stub.close(); delete process.env.SIGN_SPEAK_API_KEY; delete process.env.SIGN_SPEAK_API_URL; }
  console.log('IRIS smoke OK:', JSON.stringify({ mode: health.mode, demoIntent: demo.intent, caption: demo.regions[0].text }));
} finally { server.close(); }
