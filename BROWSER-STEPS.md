# IRIS 5 — browser steps (parent/user executes; nothing submitted or paid by this package)
Facts verified 15 Dec 2026 from sign-speak.com/hackathon: registration open through 31 Dec; **API access opens Wed 16 Dec 2026, 8:00 AM ET (= 20:00 WIB)**; 100 free API minutes; submit by **Thu 31 Dec 2026, 11:59 PM ET (= Fri 1 Jan 2027, 11:59 WIB)**; judging 1–5 Jan; winners ~6 Jan at CES; prototype free for judges through 5 Jan 2027; excluded residents: Brazil, Crimea, Cuba, Iran, North Korea, Russia (Indonesia eligible); 18+, solo OK, one final entry.

## 1) Register now (before 16 Dec)
1. Open https://www.sign-speak.com/hackathon → registration form: name, email, country (Indonesia), accept Official Rules.
2. Screenshot/save confirmation email. (Registration ≠ submission; entry is final only when the project form is sent.)

## 2) 16 Dec 20:00 WIB — activate API
1. Open the API portal link from the hackathon page/email ("API portal coming soon" on 15 Dec) → accept API terms → claim 100 free minutes → create API key.
2. Store the key ONLY as server env `SIGN_SPEAK_API_KEY` on the host (never in repo/browser/chat screenshots).
3. Smoke-test live: run locally with the key, upload/record a short signing clip, confirm badge = LIVE and caption returns. Note real latency/accuracy per model (gaze vs glance) for the feedback fields + video.

## 3) Host the live demo (free tier, must stay up through 5 Jan 2027)
- DONE 15 Dec: public repo https://github.com/sdwous/signbridge-counter + static DEMO at https://sdwous.github.io/signbridge-counter/ (GitHub Pages, simulated captions, labelled). Pages cannot hold a secret, so this is NOT the final LIVE prototype URL.
- LIVE host after key activation: import the repo into Vercel (api/*.js serverless adapter included, set env SIGN_SPEAK_API_KEY in project settings, deploy) OR any Node host (Render/Railway/Fly): start `node server.mjs`, env `SIGN_SPEAK_API_KEY`, `PORT` from host. Note 15 Dec: the stored Vercel API token lost team-scope write access (403) and the system Vercel connector lists no teams, so Vercel import is a browser step unless a fresh token is connected. Verify from a phone on mobile data: camera permission needs HTTPS; badge must read LIVE.
- Budget the 100 free minutes: demo clips 5–15 s; do NOT loop-test long videos. Watch usage in the portal.

## 4) Repo + video
1. DONE 15 Dec: public repo pushed (MIT LICENSE, `.env` gitignored, secret scan clean). After LIVE deploy, put the LIVE URL in repo README + SUBMISSION-FIELDS.md and push.
2. Record per VIDEO-SCRIPT.md (≤3:00) → upload YouTube/Vimeo public or unlisted → captions on.

## 5) Submit once, before 31 Dec 11:59 PM ET — checklist
- [ ] All fields from SUBMISSION-FIELDS.md pasted; ≤1000-char fields verified; product-feedback fields filled from real API use.
- [ ] Prototype URL opens logged-out, LIVE badge, camera works over HTTPS.
- [ ] Video ≤3:00 and plays logged-out/unlisted.
- [ ] Repo public, no keys in history (`git log -p | grep -i api` sanity check).
- [ ] Submit → save confirmation screenshot. No edits/resubmits possible after this.
