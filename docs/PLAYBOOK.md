# Saasly Sells — Build & Launch Playbook

Status: v2, 02 Dec 2026. Execution checklist for `SaaslySells_30Day_Plan.html` (Markdown mirror: `docs/PLAN.md`). If this file and the HTML disagree, the HTML wins.

## Order of work

1. **Audio-capture proof.** Prove both sides of a real phone call reach the laptop with usable levels, a transcript, and a speaker-separation answer. This is the go/no-go.
2. **Core AI loop.** Live transcription, speaker labels, conversation context, and one useful next line with measured latency.
3. **Stability.** Twenty short scenarios, failure fixes, clear recording status, and a manual stop.
4. **Five testers.** Real workflows, observed onboarding, explicit permission for any recording or quote.
5. **Ten users.** Five more testers, willingness-to-pay test, cost check, referral loop.
6. **Presence, then landing page.** Day 0 buys one cheap site plan with a free first-year domain and a mailbox, and puts up a one-page placeholder. The real landing page, written from what worked on calls, replaces it only after the prototype and testers exist.
7. **Marketing engine.** `docs/PLAN.md` and `docs/MARKETING.md` — demos, build logs, shorts, reports, waitlist push.

Why this order: the product's only proof is a working core loop on real calls. A landing page with no product has to invent proof, and a video with no page has nowhere to convert. Content is capped at 4–5 hours per week until the prototype works.

## Step 0 — Presence (Day 0, one hour)

- Buy one cheap site plan that includes a domain free for the first year, a mailbox, and hosting. Confirm the year-two renewal price and that the nameservers can be moved before paying.
- Create the mailbox and use it for every tester email, consent request, and written release. One address, not a personal inbox.
- Publish a single placeholder page: logo, one sentence, one contact link. No pricing, no demo, no waitlist, no invented proof.
- Stop. The placeholder stays until the prototype works.

**Done:** a live domain, a working address, and a one-page placeholder. No further site work until Phase 5.

**Status (2026-12-03):** the Audio Lab UI is built in `v1/`; the real device and routing test is still pending.

## Phase 0 — Audio-capture proof (Days 1–5)

### Goal

Prove the laptop can receive both sides of a real phone call, with usable audio, before building the app.

### Build

- One page that requests the default microphone, shows the input device and channel count, meters the level (left/right when stereo), transcribes live, and records locally for review.
- A visible test report: device, channels, sample rate, transcript, routing notes.
- A routing checklist for USB and Bluetooth, plus a consent reminder before any recording.
- No uploads, no accounts, no API keys on this page.

### Test

- Test with the actual phone, laptop, call app, and connection type. Write down the device/OS combination.
- Confirm both voices appear in the transcript.
- Confirm whether the input is mono or stereo. If stereo, confirm whether the two sides are separated by channel. If mono, note that diarization is required.
- Check echo, dropouts, level, and Bluetooth routing.
- Record one consented test call, inspect it, and log the result.

### Go/no-go

- **Go:** both sides are audible and transcribable; speaker separation has a viable path; latency is measurable.
- **No-go:** one side is missing, audio is unusable, or speakers cannot be distinguished. Fix the audio architecture before adding features.

### Kill criterion

If both sides and speaker separation are not solved by day 10, stop adding features and solve audio first.

## Phase 1 — Core AI loop (Days 6–12)

- Implement live transcription and speaker labels.
- Keep conversation context and show the latest transcript in a simple panel.
- Generate one useful next question, objection response, or clarification prompt.
- Measure end-to-end latency, transcription errors, speaker-label accuracy, and suggestion usefulness.
- ASR is chosen: MAI Transcribe 2 in production, Parakeet TDT locally via OpenWhispr for development. Keep keys server-side and the transcription boundary provider-agnostic. The Audio Lab's local Parakeet path is the development bridge to that boundary; browser speech is only a fallback.
- Choose the LLM provider here; keep keys server-side, document the env vars, and add a provider-agnostic boundary so the model can change.
- Do not add accounts, billing, CRM, team features, or a polished dashboard.

**Done:** end-to-end prototype works on the test setup and the latency number is written down.

## Phase 2 — Stability (Days 13–18)

- Test 20 short scenarios: interruptions, silence, accents, background noise, speaker changes, disconnects.
- Fix the highest-impact failures.
- Add clear recording status and a manual stop control.
- Publish one honest build log and one short demo using consented test audio or a clearly labelled synthetic example.
- No CRM, team accounts, advanced analytics, or complex settings.

**Done:** stable private prototype, first demo, known-limitations sheet.

## Phase 3 — Testers (Days 19–23)

- Contact consultants, small agencies, and SaaS/vibe coders selling websites or automations.
- Show the working prototype, explain limitations, recruit five testers for real workflows.
- Observe onboarding and use. Ask where Saasly interrupted, misunderstood, or helped.
- Collect explicit permission separately for any recording, quote, or public case study.

**Done:** five testers actively trying Saasly.

## Phase 4 — Ten users (Days 24–30)

- Fix only what blocks repeated use.
- Recruit five more testers through direct outreach and relevant communities.
- Offer the $15/month Starter plan only when the core experience is reliable enough to charge for; state beta limitations.
- Ask users to bring a friend: both get seven days after the referred friend becomes active.
- Review usage, cost per active user, retention intent, and the $8/month estimate.

**Done:** target of 10 active early users, first payment evidence, next build priorities.

## Phase 5 — Landing page + waitlist (after Day 30)

- Write the page from what actually worked on calls, not the hypothesis.
- Review Freebuff's Website Builder templates (freebuff.com/website-builder) before hand-building; borrow layout, not assets.
- One page, one promise, one CTA. No pricing, demo, auth, blog, or dashboard.
- Alternating light/dark sections; black and white carry; green accent at 15% or less.
- The logo is the only brand asset. A cockpit still may be used only if it is real and consented.
- Waitlist form: label, validation, loading, success, error, duplicate handling. Key stays server-side; honeypot and rate limit.
- Deploy to the domain bought on Day 0, verify HTTPS and the OG preview, record the live URL in `HANDOFF.md`.

## Verification

- `npm run build`, `npm run lint`, and `npm run typecheck` pass on every app change.
- The audio page works in Chrome/Edge with no login, no upload, and no API key.
- A real 5+ minute call produces a usable transcript and an honest debrief.
- A viewer understands the product from 30 seconds of silent footage.
- No invented names, logos, metrics, or screenshots.

## Guardrails

- Consent before recording; written release before publishing.
- No raw calls in a public bucket.
- No pricing, retention, or accuracy claim before it is measured.
- No paid ads until 100 signups and a page that converts organically.
- No contractors or hires until $10k MRR; editing is the only bought service, after eight episodes.

## Change protocol

Update the HTML plan, `docs/PLAN.md`, spec, code, copy, playbook, handoff, brand docs, and memory in the same pass. A stale document is a bug.
