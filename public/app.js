'use strict';
const $ = (id) => document.getElementById(id);
const state = { stream: null, recorder: null, chunks: [], started: 0, timer: null, caption: '', intent: 'general', log: [], demoIdx: 0, confirmed: false };
const QUICK = ['I have an appointment today.', 'I need a prescription refill.', 'I am in pain, I need help.', 'Where is the waiting room?', 'How much does this cost?', 'Please write it down for me.'];
const REPLIES = ['Your appointment is confirmed.', 'Please take a seat, we will call your number.', 'Your prescription will be ready in 15 minutes.', 'A staff member who signs is coming to help.'];

function log(who, text) {
  state.log.push({ who, text, at: new Date().toLocaleTimeString() });
  const li = document.createElement('li');
  li.innerHTML = `<b></b> <span></span> <time></time>`;
  li.querySelector('b').textContent = who; li.querySelector('span').textContent = text; li.querySelector('time').textContent = state.log.at(-1).at;
  $('log').append(li); li.scrollIntoView({ block: 'nearest' });
}
function status(msg) { $('status').textContent = msg; }

function showCaption(text, intent, confidence) {
  state.caption = text; state.intent = intent || 'general';
  $('caption').textContent = text;
  $('intentBadge').textContent = `Intent: ${state.intent}`;
  $('confBadge').textContent = `Confidence: ${confidence == null ? '—' : Math.round(confidence * 100) + '%'}`;
  state.confirmed = false;
  $('confirmBtn').disabled = !text;
  for (const id of ['speakBtn', 'ticketBtn']) $(id).disabled = true; // gated until customer confirms
  log('Customer (ASL → English)', text);
}

const DEMO_LINES = ['Hello, I have an appointment at ten o clock.', 'I need a refill for my prescription, please.', 'Where is the waiting room?'];
function clientIntent(text) {
  const t = ' ' + text.toLowerCase() + ' ';
  if (/\b(help|emergency|pain|hurt|bleeding|dizzy|chest|allergic|allergy)\b/.test(t)) return 'emergency';
  if (/\b(prescription|refill|medicine|medication|pharmacy|pills?)\b/.test(t)) return 'prescription';
  if (/\b(appointment|schedule|reschedule|doctor|visit|check.?in)\b/.test(t)) return 'appointment';
  if (/\b(pay|payment|bill|insurance|cost|price)\b/.test(t)) return 'payment';
  if (/\b(where|bathroom|restroom|exit|room|floor)\b/.test(t)) return 'directions';
  return 'general';
}
async function recognize(base64) {
  status('Recognizing with IRIS 5…');
  let data;
  try {
    const res = await fetch('api/recognize', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payload: base64, model: $('model').value, hint: 'Service counter conversation: appointments, prescriptions, directions, payment.' }) });
    data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Recognition failed');
  } catch (e) {
    // Static hosting (e.g. GitHub Pages) has no /api: fall back to clearly
    // labelled simulated captions so the full workflow stays evaluable.
    // A real server error in LIVE mode must not be masked, so only fall
    // back when the API route itself is unreachable/not JSON.
    if (!/failed to fetch|networkerror|unexpected token|not valid json|load failed/i.test(e.message)) throw e;
    const text = DEMO_LINES[state.demoIdx++ % DEMO_LINES.length];
    data = { mode: 'demo', model: $('model').value, regions: [{ text, confidence: 0.94 }], intent: clientIntent(text) };
  }
  const text = data.regions.map(r => r.text).join(' ') || '(No signing recognized — try again, hands + face in frame.)';
  showCaption(text, data.intent, data.regions[0]?.confidence);
  status(data.mode === 'demo' ? '⚠️ Demo caption (simulated). Add SIGN_SPEAK_API_KEY on the server for live IRIS 5.' : `Live IRIS 5 (${data.model}) caption received.`);
  return data;
}
const blobToBase64 = (blob) => new Promise((ok, err) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = err; r.readAsDataURL(blob); });

$('camBtn').onclick = async () => {
  try {
    state.stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    $('preview').srcObject = state.stream; $('recBtn').disabled = false; $('camBtn').textContent = 'Camera on ✓'; status('Camera ready. Record 1–2 sentences of signing.');
  } catch { status('Camera blocked. You can still upload a signing video or use quick phrases.'); }
};
$('recBtn').onclick = () => {
  if (state.recorder?.state === 'recording') return state.recorder.stop();
  state.chunks = []; state.recorder = new MediaRecorder(state.stream);
  state.recorder.ondataavailable = (e) => e.data.size && state.chunks.push(e.data);
  state.recorder.onstop = async () => {
    clearInterval(state.timer); $('recDot').hidden = true; $('recBtn').textContent = '● Record signing';
    try { await recognize(await blobToBase64(new Blob(state.chunks, { type: state.recorder.mimeType }))); }
    catch (e) { status('⚠️ ' + e.message); }
  };
  state.recorder.start(); state.started = Date.now(); $('recDot').hidden = false; $('recBtn').textContent = '■ Stop & translate';
  state.timer = setInterval(() => { const s = (Date.now() - state.started) / 1000; $('recTime').textContent = s.toFixed(1) + 's';
    if (s >= 20) state.recorder.stop(); }, 100);
};
$('fileInput').onchange = async (e) => { const f = e.target.files[0]; if (!f) return;
  try { await recognize(await blobToBase64(f)); } catch (err) { status('⚠️ ' + err.message); } };
$('demoBtn').onclick = () => recognize('').catch(e => status('⚠️ ' + e.message));

for (const q of QUICK) { const b = document.createElement('button'); b.textContent = q;
  b.onclick = () => { showCaption(q, 'quick-phrase', 1); status('Quick phrase selected (no API call).'); }; $('chips').append(b); }
for (const q of REPLIES) { const b = document.createElement('button'); b.textContent = q;
  b.onclick = () => showReply(q); $('replyChips').append(b); }

$('speakBtn').onclick = () => { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(state.caption)); };
$('confirmBtn').onclick = () => { state.confirmed = true; for (const id of ['speakBtn', 'ticketBtn']) $(id).disabled = !state.caption; log('Customer', '✓ Confirmed caption is correct'); status('Confirmed by customer. Safe to act on it.'); };
$('ticketBtn').onclick = () => {
  const n = 'A-' + String(Math.floor(100 + Math.random() * 900));
  const desk = { emergency: 'Triage desk — NOW', prescription: 'Pharmacy counter', appointment: 'Check-in desk', payment: 'Billing desk', directions: 'Information desk' }[state.intent] || 'Service desk';
  showReply(`Ticket ${n} · Please go to: ${desk}`); log('System', `Queue ticket ${n} → ${desk} (intent: ${state.intent})`);
};
function showReply(text) { $('replyBig').textContent = text; log('Staff', text); }
$('replyBtn').onclick = () => { const v = $('replyInput').value.trim(); if (v) { showReply(v); $('replyInput').value = ''; } };
$('replyInput').onkeydown = (e) => { if (e.key === 'Enter') $('replyBtn').click(); };
$('micBtn').onclick = () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return status('Speech recognition not supported in this browser — type the reply instead.');
  const r = new SR(); r.lang = 'en-US'; r.onresult = (e) => showReply(e.results[0][0].transcript);
  r.onerror = () => status('Microphone blocked — type the reply instead.'); r.start(); status('Listening… speak the reply.');
};
$('exportBtn').onclick = () => {
  const txt = state.log.map(l => `[${l.at}] ${l.who}: ${l.text}`).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); a.download = 'signbridge-transcript.txt'; a.click();
};
$('clearBtn').onclick = () => { state.log = []; $('log').innerHTML = ''; showCaption('', 'general', null); $('caption').textContent = 'Cleared.'; $('replyBig').textContent = 'Cleared.'; };
$('bigText').onchange = (e) => document.body.classList.toggle('big', e.target.checked);
$('contrast').onchange = (e) => document.body.classList.toggle('contrast', e.target.checked);

fetch('api/health').then(r => r.json()).then(h => {
  $('modeBadge').textContent = h.mode === 'live' ? '● LIVE · Sign-Speak IRIS 5' : '● DEMO MODE · simulated captions';
  $('modeBadge').classList.toggle('live', h.mode === 'live');
}).catch(() => { $('modeBadge').textContent = '● DEMO MODE · static hosting, simulated captions'; });
