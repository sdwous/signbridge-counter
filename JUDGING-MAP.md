# Judging map — how SignBridge Counter scores on each published criterion
Weights from sign-speak.com/hackathon (verified 15 Dec 2026).

| Criterion | Weight | Our evidence in demo/video |
|---|---|---|
| Impact on the Deaf community | 30% | Solves a daily, concrete exclusion (clinic/pharmacy/public-service counters) end-to-end: sign → understood → ticket → reply. Not a novelty translator. Emergency routing = safety impact. |
| Technical implementation | 25% | Real IRIS 5 integration (`/recognize-sign`, selectable gaze/view/glance/glimpse, hint, BLOCKING, caption regions, log-confidence), server-side key, zero-dep runnable repo + smoke test, labelled demo fallback. |
| Innovation & creativity | 20% | Confirm-before-speak safety pattern + intent→queue-ticket routing turns recognition into a completed service; two-way counter (staff speech/text → large text) in one kiosk. |
| Accessibility & UX | 15% | Built for the user: large text, high contrast, quick phrases, framing guidance, keyboard/screen-reader labels, privacy (no video storage, clear/export). |
| Demonstration & presentation | 10% | Working sign→caption→ticket in first 15 s of video; honest confidence; live demo judges can try through 5 Jan. |

## Risks & mitigations
- **API opens 16 Dec, docs may differ** → response normalizer tolerates shape variants; re-verify payload on activation day before recording.
- **100 free minutes burn** → short clips, gaze only for final takes, glance for rehearsals; monitor portal usage.
- **Signer fluency** → conversational-speed fluent signing or permitted sample; never simulate captions in live mode (demo mode is labelled).
- **Hosted demo down during judging** → free-tier host + health endpoint; keep it up through 5 Jan 2027; repo run-steps as backup.
