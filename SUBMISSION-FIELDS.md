# IRIS 5 — submission fields (copy-paste ready, form at sign-speak.com/hackathon)
Deadline: **Thu 31 Dec 2026, 11:59 PM ET** (= Fri 1 Jan 2027, 11:59 WIB). One entry, final once submitted — no edits. Prototype must stay free for judges through 5 Jan 2027. Fields capped at 1,000 chars are drafted under the cap (verify counts before submit).

**Your name / Email / Team name / Collaborators:** [isi saat submit — solo: team name kosong]

**Project name:** SignBridge Counter

**Short description:**
SignBridge Counter is a two-way ASL service-counter kiosk for clinics, pharmacies and public-service desks. A Deaf customer signs to the camera, Sign-Speak IRIS 5 turns it into English, staff see and hear it, and the visit actually completes: confirmed caption, routed queue ticket, large-text staff reply.

**What problem does it solve, and who is it for?** (≤1000)
Service counters assume speech. A Deaf customer collecting a prescription or checking in for an appointment must write notes, hope staff can sign, or bring an interpreter for a two-minute task — and generic ASL translators stop at a caption without completing the service. SignBridge Counter is built for Deaf and hard-of-hearing customers and the front-desk staff serving them. The customer signs 1–2 sentences; IRIS 5 captions it in large text with confidence; nothing is spoken or acted on until the customer confirms the caption is correct. The app detects the intent (appointment, prescription, emergency, payment, directions) and creates the right queue ticket, while staff reply by typing or speaking and the answer appears in extra-large text. Quick phrases cover no-camera moments, and high-contrast/extra-large modes keep it usable under real counter conditions.

**Which parts are new?** (≤1000)
Everything is new, built for this hackathon: the kiosk UI (camera recording with framing guidance, video upload, quick phrases), the server-side IRIS 5 integration and caption-region/confidence normalization, intent detection and queue-ticket routing, confirm-before-speak safety flow, staff reply in large text with speech-to-text, transcript export, and accessibility modes. No prior project was reused; only the Sign-Speak API and standard browser APIs (MediaRecorder, SpeechSynthesis/Recognition) are external.

**Working prototype:** [URL hosted LIVE demo — wajib mode LIVE, bukan demo; demo publik saat ini (DEMO mode, statis): https://sdwous.github.io/signbridge-counter/ — ganti dengan URL LIVE setelah API key aktif 16 Des; + repo link + run steps: `SIGN_SPEAK_API_KEY=<your-key> node server.mjs`]

**Demo video:** [YouTube/Vimeo ≤3:00, public/unlisted — script di VIDEO-SCRIPT.md]

**How is Sign-Speak's technology integrated?** (≤1000)
The browser records a short signing clip (or accepts an upload) and sends base64 video to our server, which calls POST https://api.sign-speak.com/recognize-sign with the X-api-key header, request_class BLOCKING, single_recognition_mode true, a counter-context hint, and a selectable IRIS 5 model (iris.5.gaze by default; view/glance/glimpse for speed). The key never reaches the browser. We normalize the returned caption regions (text, timestamps, log-confidence converted with EXP) into a large-text caption with a confidence badge, extract the service intent, and only after customer confirmation speak it aloud and/or create a queue ticket. Demo mode with simulated captions exists for keyless evaluation and is clearly labelled in the UI; the submitted hosted demo runs live on IRIS 5.

**Technical verification:** https://github.com/sdwous/signbridge-counter — zero-dependency Node app; `npm test` smoke-tests health, demo recognition, IRIS response normalization (incl. log-confidence) and intent routing. Server logs/API usage will match the demo video's live captions.

**Code repository link:** https://github.com/sdwous/signbridge-counter

**Product feedback — How easy was the API?** [isi SETELAH API dibuka 16 Des & benar-benar dipakai — jangan karang. Kerangka: docs jelas soal model IRIS + caption regions; …]
**What worked well?** [dari pengalaman nyata 16 Des+: model gaze/glance, hint, confidence]
**What should we improve?** [dari pengalaman nyata: mis. contoh respons lengkap, error messages, WebRTC quickstart]
