# IRIS 5 demo video script — ≤3:00 (target 2:40), YouTube/Vimeo public/unlisted, English or ASL, captions on
Rule: show it WORKING in the first 15 seconds. Record the hosted LIVE demo (badge "LIVE · Sign-Speak IRIS 5" visible). No copyrighted music/footage. Optional captions via signcaption.ai.

| Time | Visual | Narration / on-screen text |
|---|---|---|
| 0:00–0:15 | Split screen: person signs to laptop camera → caption appears big: "I need a refill for my prescription, please." Ticket pops: "A-214 · Pharmacy counter" | "A Deaf customer signs. The counter understands — and the visit actually gets done. This is SignBridge Counter, powered by IRIS 5." |
| 0:15–0:35 | Pharmacy counter, customer writing on paper, staff shrugging (staged, no brands) | "Service counters assume speech. For a two-minute refill, Deaf customers write notes, hope staff sign, or bring an interpreter. A caption alone doesn't finish the job." |
| 0:35–1:20 | Full live flow, uncut: record signing (appointment) → caption + confidence + intent badge → customer taps Confirm → staff hears TTS → ticket created | "Sign one or two sentences at natural speed. IRIS 5 — iris.5.gaze — captions it with confidence. Nothing is spoken or ticketed until the customer confirms it's right. Intent detected: appointment. Ticket routed to check-in." |
| 1:20–1:50 | Staff types/speaks reply → extra-large text; quick-phrase tap; high-contrast + extra-large toggle | "Staff reply by typing or speaking; the answer shows extra-large. No camera? Quick phrases. High contrast and extra-large text for real counter conditions." |
| 1:50–2:15 | Code/architecture slide: browser → server proxy → POST /recognize-sign; model selector gaze→glimpse | "Under the hood: base64 video to our server, key never in the browser, BLOCKING request with a counter-context hint, caption regions normalized, log-confidence converted. Swap gaze for glimpse when speed matters." |
| 2:15–2:40 | Emergency quick phrase → triage ticket; transcript download; clear button | "Emergency intent routes straight to triage. Transcript exports for the record, then clears — video is never stored. Sign at the counter. Be understood." |
| 2:40–2:50 | End card: name, live demo URL, repo URL | "SignBridge Counter. Try the live demo — link below." |

## Recording checklist
- [ ] LIVE badge visible; sign real ASL at conversational speed, landscape, head+hands in frame (docs guidance) — if signer isn't fluent, use a fluent signer/sample with permission; never fake captions in live mode.
- [ ] Pre-test the exact sentences; keep the best take; show confidence honestly.
- [ ] Captions burned/uploaded; audio levels checked; ≤3:00 hard cap.
- [ ] Title: "SignBridge Counter — ASL service-counter kiosk powered by Sign-Speak IRIS 5 (IRIS 5 Hackathon)"
