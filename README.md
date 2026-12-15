# SignBridge Counter 🤟

**Sign at the counter. Be understood.** A two-way ASL service-counter kiosk for clinics, pharmacies and public-service desks, powered by **Sign-Speak IRIS 5**.

**Live demo (DEMO mode until API key activation on 16 Dec 2026):** https://sdwous.github.io/signbridge-counter/ · **Repo:** https://github.com/sdwous/signbridge-counter

Built for the [IRIS 5 Hackathon](https://www.sign-speak.com/hackathon) — $7,500 pool ($5,000 / $1,500 / $1,000), submit by **Thu 31 Dec 2026, 11:59 PM ET**, winners announced ~6 Jan 2027 at CES.

## The problem
Voice assistants and service counters assume speech or typing. A Deaf customer at a pharmacy counter must write notes, hope a staff member signs, or bring an interpreter for a two-minute refill. Generic "ASL translators" stop at a caption — they don't complete the service.

## What it does (a complete counter visit, not just a caption)
1. **Customer signs** to the kiosk camera (or uploads a clip) → IRIS 5 (`POST https://api.sign-speak.com/recognize-sign`, model selectable: `iris.5.gaze` default) returns English caption regions with timestamps + confidence.
2. **Staff sees it big and can hear it** (text-to-speech) — but only after the **customer confirms** the caption is right. Recognition errors never silently become actions.
3. **Intent routing**: appointment / prescription / emergency / payment / directions → one tap creates the right **queue ticket** ("Ticket A-214 · Pharmacy counter") shown back to the customer.
4. **Staff replies** by typing or speaking → shown in extra-large text; one-tap canned replies for common answers.
5. **Quick phrases** for when there's no camera/time, **transcript** export, high-contrast + extra-large-text modes, full keyboard/screen-reader labelling (WCAG-minded).
6. **Privacy**: video is sent only for recognition and never stored by this app; the API key lives server-side only; transcript lives in the tab until cleared/downloaded.

## Run it (zero dependencies, Node ≥ 18)
```bash
node server.mjs            # http://localhost:4173  (DEMO mode, simulated captions, clearly labelled)
SIGN_SPEAK_API_KEY=<your-key> node server.mjs   # LIVE IRIS 5 mode
npm test                   # smoke test
```
Demo mode exists so judges can evaluate the full workflow with no key; the badge in the UI always says which mode is running. **For the hackathon submission the hosted demo must run LIVE** (meaningful API use is a rule) — see `BROWSER-STEPS.md`.

## Architecture
```
Browser kiosk (camera / upload / quick phrases)
  └─ POST /api/recognize {payload: base64 video, model, hint}   ← key never in browser
       └─ server.mjs ── POST api.sign-speak.com/recognize-sign
            {payload, request_class:"BLOCKING", model:"iris.5.gaze", single_recognition_mode:true}
       └─ normalize caption regions (log-confidence → 0..1) + extract intent
  └─ confirm-before-speak → TTS / queue ticket / staff reply (large text / speech-to-text)
```
Files: `server.mjs` (static + API proxy + intent), `lib/core.mjs` (shared recognition logic), `api/` (Vercel serverless adapter for the LIVE host), `public/` (kiosk UI), `docs/` (GitHub Pages static copy of `public/`), `test/smoke.mjs`.
Docs used: Sign-Speak RESTful ASL Recognition (payload base64, `X-api-key` header, IRIS model names, caption regions, `EXP(confidence)`).

## Honest limits
- Recognition quality is IRIS 5's; the confirm step + quick phrases are the safety net, and the UI teaches the docs' guidance (landscape, head+hands in frame, conversational speed, 1–2 sentences).
- Staff→customer is large text (+ optional speech-to-text), not an ASL avatar; `produce-sign` avatar reply is the first post-hackathon upgrade.
- Queue tickets are local; wiring to a real clinic queue/EHR is an integration, not a redesign.
