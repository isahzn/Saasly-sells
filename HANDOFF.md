# Handoff: Saasly Sells — v1 recording workspace with local Parakeet

## Session Metadata

- Created: 2026-11-29
- Last updated: 2026-12-07
- Project: `C:/Users/Dell/OneDrive/Pictures/Desktop/Saasly Sells`
- Branch: `main` at `22d9845`, pushed to `origin` (`isahzn/Saasly-sells`).
- Working tree: clean.

## Current State Summary

V1 is the **Audio Lab** in `v1/`: choose an input, meter both channels, measure L/R match, transcribe live, label speakers by channel, confirm consent, and produce a local report with Go / Partial / No-go.

The interface is now a **recording workspace**, rebuilt on 2026-12-03:

- **Setup** is one console: session context and consent on the left, input and routing on the right, a readiness bar with the single **Start recording** action at the bottom, then recent recordings.
- **Live** is transcript-first: a full-height reading column with time, speaker, and 17px turn text; a rail for live signal traces, notes and moments, and the speaker map; a persistent recording header with timer and end action.
- **Report** leads with the verdict and the real summary numbers, then recording, evidence, notes, and transcript.

The redesign changes presentation only. All props, handlers, consent behavior, storage, exports, and transcription wiring are unchanged.

The **provider-agnostic transcription boundary is wired**. Development uses **Parakeet TDT locally through OpenWhispr**; production is intended to use **MAI Transcribe 2**, which is still a stub. Browser `SpeechRecognition` is the fallback when the local provider is unavailable.

The **AI loop is not wired**. No real phone/laptop call has been run, so the Days 1–5 audio gate remains open.

**Layout rule:** all v1 app code lives in `v1/`. The repo root is docs, brand, plan, and reference material. Do not put product code at the root.

**Frontend-only export (2026-12-03):** `tmp/saasly-sells-v1-frontend.zip` packages the app without `app/api/` or the server transcription providers, and `tmp/saasly-sells-v1-frontend.html` is a single-file, sample-data rendering of setup, live, and report. Both are review artifacts, not a change to v1 behavior.

## Published (2026-12-07)

The repo is on GitHub as `isahzn/Saasly-sells`, and `origin` points at it. `main` holds the v1
Audio Lab, the brand rename, the shelved `mail/` folder, the refreshed plan and docs, the
project-local skills, and the launch-ad cut in `tmp/launch-ad/`.

The remote still had the earlier root-level call-room prototype and its design notes. It was
merged and then removed: `v1/` is the product, the root is docs and reference only. The
superseded prototype's history stays in git.

No app code changed in this step, so every verification result below still stands.

## What Changed This Session

### Recording workspace redesign (latest)

- Rebuilt `SetupScreen` around a single console instead of the hero-plus-card grid: session fields, consent script, input device, live level, channel match, collapsed routing checklist and notes, a readiness bar, and a quiet recent-recordings table.
- Rebuilt `LiveScreen` as a transcript-first cockpit:
  - Persistent header with recording state, timer, input summary, and end action.
  - Consent band before confirmation; disconnected banner.
  - Reading column with 17px turns, clickable speaker labels, low-confidence note, inline label flag, hover flag control, auto-scroll pinned to the latest line, and **Jump to latest** when scrolled up.
  - Rail with **live canvas signal traces** for each channel, device/route/L-R metadata, a large notes area with **Mark moment · M**, and the speaker map. Mono input shows one channel row.
- Rebuilt the report's lead: the verdict is the largest element, the four equal summary cards became one inline summary block, and the transcript now matches the live reading style. Recording, evidence, notes, and exports are unchanged in behavior.
- Refined shared surfaces: slimmer `BrandHeader`, quieter `Button` typography and hover, thinner `Meter`, new `.meta` sentence-case metadata style, and 4.5:1 small-text contrast.
- Updated the metadata title to **Record a call · Saasly Sells**.

Verification: `npm run typecheck`, `npm run lint`, and `npm run build` pass. `/`, `/preview/live`, and `/preview/report` return 200. Headless Chrome screenshots were inspected at 1440×1000 and at 390×844/1500; the 390px emulation has no horizontal overflow (`scrollWidth` 390). The static preview shows one live trace sample at the right edge; a real call fills the trace over about eight seconds.

### Earlier the same day

- Installed two project-local community skills after the user named them: `.agents/skills/unslop-ui` (UI AI-tell cleanup) and `.agents/skills/ui-ux-pro-max` (searchable UI/UX guidance). Both were installed with `--yes`; they are unvetted community skills.
- Ran an unslop pass across `v1/`. The unslop-ui verdict was **Heavy**; decorative eyebrows, section numbers, fake status dots/pills, forward arrows, edge stripes, glows, gradients, and ambient motion were removed. Real state stays. The new design keeps those rules.
- Wired the transcription boundary: `lib/transcription/` (types, provider selection, OpenWhispr, MAI stub), `app/api/transcribe/route.ts`, and `lib/transcription/local-session.ts` (five-second per-channel chunks, serial queue, drain on stop).
- Verified local Parakeet end to end in headless Chrome with a fake microphone; the fake input was dual-mono, so it duplicated lines across channels.
- Packaged the frontend-only zip and the standalone HTML demo.

## Architecture

```
setup / live / report   components/CallLab.tsx
local chunks            lib/transcription/local-session.ts
                        ├─ MediaStreamAudioDestinationNode per channel (lib/audio/engine.ts)
                        ├─ 5 s MediaRecorder chunks, skip <0.3 s of speech
                        ├─ one serial queue, 60 s request timeout, 15 s drain on stop
                        └─ POST /api/transcribe (multipart audio)
server boundary         app/api/transcribe/route.ts
                        └─ lib/transcription/index.ts
                           ├─ openwhispr.ts -> localhost bridge -> Parakeet TDT
                           └─ mai.ts (stub; no API contract yet)
fallback                lib/speech.ts -> browser SpeechRecognition
report                  TestReport.transcription -> screen, JSON, Markdown
```

### Provider selection

`v1/lib/transcription/index.ts` chooses a provider from `TRANSCRIPTION_PROVIDER`:

- `openwhispr` — development; the default when `NODE_ENV` is not production.
- `mai` — production; the default in a production build, but **not implemented**.
- Status is cached for 5 seconds; `GET /api/transcribe` forces a fresh check.

### Local provider (OpenWhispr)

- Reads the bridge file at `~/.openwhispr/cli-bridge.json` (port and token). Never print or store the token.
- Checks `/v1/health` and `/v1/transcribe/models`; requires `parakeet-tdt-0.6b-v3` to be downloaded.
- Writes each chunk to a unique file in the OS temp directory, sends the **file path** to the bridge's `/v1/transcribe`, and deletes the file in `finally`.
- Default model `parakeet-tdt-0.6b-v3`; default language `en`. Both are overridable with env vars.
- Provider request timeout: 45 s.

### Production provider (MAI)

- `getMaiStatus()` returns `available: false` even when a key is present, so the app does not falsely enter server mode.
- `transcribeWithMai()` throws “not wired yet”.
- **No API contract, endpoint, or credentials have been supplied.** Do not describe MAI as working.

### API route

- `GET /api/transcribe` returns provider status; it returns a fallback object rather than crashing if status detection fails.
- `POST /api/transcribe` accepts a multipart form with `audio` (required) and `language` (optional).
- Blocks above 8 MiB; returns 503 when the provider is unavailable and 502 when transcription fails.
- Node.js runtime, forced dynamic.

### Client session

- Server mode starts only when the status says `available: true`; otherwise the app uses browser speech if supported.
- Each channel records independently. The session skips chunks with less than 0.3 s of speech (using the engine's speech counter), then sends channels through one queue.
- Because the queue is serial, two channels can roughly double the lag behind live audio. The live label reports the last HTTP request latency; the five-second capture window is additional, so the first text usually appears about five seconds plus inference after the speech. With two channels, the second chunk waits for the first.
- Ending a consented test flushes the current chunks and waits up to 15 s for the queue to drain; the UI shows “Finishing”.
- Discarding a test aborts new chunks. An in-flight request may still finish, but its text is ignored and the report is not saved.

### Consent and reporting

- Recording starts with the consent ask on it, matching the existing gate design.
- A test is saved only after “They said yes”. A no discards the recording and transcript; exports are disabled without consent.
- The report records `transcription: { provider, model }`; the browser fallback records `browser · SpeechRecognition` only when the browser supports it.
- Audio remains in memory. Transcription chunks go to a temp file and are deleted after each request; saved tests keep the report and transcript in localStorage (`saasly.audioTests.v1`).

## Design Direction

- Flat black cockpit; type, spacing, and hairlines carry hierarchy.
- Green `#5FF90B` is reserved for real state and the one strong verdict moment. No decorative glows, gradients, edge stripes, fake pills, or ambient motion.
- Sentence-case metadata in Geist Mono at 10px; uppercase reserved for true labels. Geist Sans for headings, controls, and transcript.
- Real state only: recording, consent, input open, transcription provider, flags, moments, saved/not saved.
- Setup and report use a 1200px / 1120px column; live uses a 1560px workspace with a 372px rail.
- Mobile: the live rail stacks below the transcript; the header collapses the end action to **End**; the setup console stacks session, consent, then input.

## Critical Files

| File | Purpose |
|------|---------|
| `v1/components/CallLab.tsx` | State machine, provider status, session lifecycle, consent, async finish, report wiring |
| `v1/components/SetupScreen.tsx` | Single recording console, readiness bar, saved recordings |
| `v1/components/InputPanel.tsx` | Device selection, input error, live meters, specs, collapsed routing checklist and notes |
| `v1/components/LiveScreen.tsx` | Recording header, consent band, transcript with auto-scroll, canvas signal traces, notes/moments, speaker map |
| `v1/components/ReportScreen.tsx` | Verdict-led report, inline summary, evidence, recording, transcript, exports |
| `v1/app/globals.css` | Flat black tokens, `.meta`/`.label`, surfaces, fields, pills, scroll; no ambient animation |
| `v1/components/Button.tsx`, `Meter.tsx` | Shared controls and channel meters |
| `v1/components/BrandHeader.tsx` | Slim product bar for setup and report |
| `v1/lib/transcription/types.ts` | Status, request, result, and provider contract |
| `v1/lib/transcription/index.ts` | Provider selection, status cache, dispatch |
| `v1/lib/transcription/openwhispr.ts` | Local bridge health/model checks and file-path transcription |
| `v1/lib/transcription/mai.ts` | Production stub; deliberately unavailable |
| `v1/lib/transcription/local-session.ts` | Per-channel five-second chunk recorder and serial queue |
| `v1/app/api/transcribe/route.ts` | `GET` status, `POST` chunk |
| `v1/lib/audio/engine.ts` | Input, per-channel analysis, channel streams, speech seconds, local recording |
| `v1/lib/speech.ts` | Browser speech fallback |
| `v1/lib/types.ts` | `TestReport`, including optional transcription metadata |
| `v1/lib/report.ts` | Verdict, evidence, Markdown export |
| `v1/.env.example` | Provider/model/language and MAI placeholders |
| `v1/app/preview/` | Noindex sample-data previews |
| `tmp/saasly-sells-v1-frontend.zip` | Frontend-only source export; no API or server providers |
| `tmp/saasly-sells-v1-frontend.html` | Standalone sample-data HTML of setup, live, and report |

## Verified

- After the redesign: `npm run typecheck`, `npm run lint`, and `npm run build` all pass in `v1/`. Build routes: `/`, `/_not-found`, `/api/transcribe` (dynamic), `/preview`, `/preview/live`, `/preview/report`. `/`, `/preview/live`, and `/preview/report` return 200 from the dev server.
- Headless Chrome review at 1440×1000 and at 390×844/390×1500: no horizontal overflow at 390 (`documentElement.scrollWidth` 390), canvas traces sized 323×36 at desktop and 350×36 at mobile. Screenshots are in `tmp/shots/` (review artifacts, not committed).
- The report preview shows the verdict band, inline stats (06:52, 58 words, 83% label accuracy, stereo), recording, evidence, and the transcript.
- Earlier: Parakeet end-to-end through the app in headless Chrome with a spoken WAV fed as the fake microphone. The live screen showed `PARAKEET TDT · LOCAL · 1.2S · 4 LINES`; the report recorded `nvidia · parakeet-tdt-0.6b-v3`, 6 lines / 49 words. The fake input was **dual-mono** (L/R match 1.00), so both channels produced duplicate lines in YOU/THEM. That is a harness limitation, not proof of stereo separation.
- Earlier: `GET /api/transcribe` returned:
  `{ available: true, provider: "openwhispr", label: "Parakeet TDT · local", model: "parakeet-tdt-0.6b-v3", detail: "Runs through OpenWhispr on this machine." }`
- Earlier: a direct `POST` with a 2.1 s WebM returned text, provider `nvidia`, model `parakeet-tdt-0.6b-v3`, latency **1811 ms**. Proper nouns were wrong (“Susley cells” for “Saasly Sells”).
- Earlier: the frontend-only export built clean from a temporary copy (`v1/.export-check`, removed after) with only `/`, `/_not-found`, and the three `/preview` routes. The standalone HTML was structurally checked, not viewed in a browser.
- Screenshots `v1/preview-parakeet-live.png` and `v1/preview-parakeet-report.png` are **pre-refresh** functional captures; they do not show the current layout.

### Not verified

- A real phone → laptop call over USB or Bluetooth. **The audio gate is still open.**
- Real stereo separation and speaker attribution with two different sides.
- The new recording workspace with a real microphone and live transcription (the visual review used sample data).
- Long calls, OpenWhispr restarts mid-call, provider timeouts, network loss, or browser fallback under load. Error UI exists but was not stress-tested.
- MAI Transcribe 2: no implementation, contract, or credentials.
- Browser speech on a real device (the fallback was not used in the working test).
- The owner's review of the new visual direction at desktop and narrow widths.

## Pending Work

1. **Run the real device test.** Phone, laptop, call app, and USB/Bluetooth connection. Record device/OS, level, echo, channel count, second-channel activity, transcript quality, and latency. This is the actual go/no-go.
2. **Verify speaker attribution on real speech.** Measure wrong-label rate; confirm whether the two sides arrive as separate channels or a duplicated mix.
3. **Review the recording workspace with the owner.** The screens were inspected at 1440 and 390; the direction still needs the human's sign-off and a real-call pass.
4. **Implement MAI Transcribe 2** behind the existing boundary: contract, credentials, timeout/error mapping, and a status that only reports available when the call works. Do not hard-code a provider in the UI.
5. **Build the AI loop.** Context, suggestion contract, latency measurement, manual fallback. The live rail has room for a cue panel when that exists; do not fake suggestions before it does.
6. **Stability pass.** Twenty short scenarios, disconnects, bridge restarts, long calls, manual stop.
7. **Keep the repo current.** One commit per change, with `HANDOFF.md` and `agents-meet.md`
   updated in the same pass. Commit and push when the user asks; no AI attribution.

## Open Questions

- Which phone, laptop, call app, and connection for the first real test?
- What is the MAI Transcribe 2 API contract, pricing, data-retention policy, and credential process?
- Which LLM provider for suggestions; expected latency and cost?
- Which hosting plan, domain, and mailbox (Day 0 presence still not done)?
- ~~Rename the GitHub repo and `origin` from the old `Sally-sells` slug?~~ Done 2026-12-07: the
  repo and `origin` are `Saasly-sells`.
- Does the consent flow match the jurisdiction and platform rules for the first test call?
- Does the new recording-workspace direction match the owner's taste, or should the next pass push it further?

## Environment State

- Node 24.14.1, npm 11.11.0.
- Next.js 16.5, React 19, Tailwind 4, TypeScript pinned to 6.0.3.
- OpenWhispr is running on this machine; the bridge is at `http://127.0.0.1:8200` and the token lives in `~/.openwhispr/cli-bridge.json`. Parakeet TDT `parakeet-tdt-0.6b-v3` is downloaded. Provider status is fetched when the app mounts; reload after starting OpenWhispr if the page already loaded.
- No `.env` file is required for the default local path. `v1/.env.example` documents `TRANSCRIPTION_PROVIDER`, `OPENWHISPR_MODEL`, `OPENWHISPR_LANGUAGE`, and the MAI placeholders.
- Dev server: `npm run dev` in `v1/`, at `http://localhost:3000`. It was left running at handoff.
- **Use `localhost`, not `127.0.0.1`.** Next dev blocks its dev resources for `127.0.0.1`; the page can render but fail to hydrate. Add `allowedDevOrigins` only if that changes.
- Project-local skills: `.agents/skills/unslop-ui` and `.agents/skills/ui-ux-pro-max`. They are not part of the product bundle.
- No secrets are recorded in this file or memory.

## Cautions for Resuming Agent

- Do not add app code at the repo root. Everything belongs in `v1/`.
- Do not claim the audio gate passed. Only a real phone/laptop test can do that.
- Do not describe MAI as working; it is a stub.
- Do not commit or push without asking. No AI attribution in commit messages.
- Consent is a hard gate. A no discards the recording and transcript.
- **Consent timing:** local chunks start transcribing as soon as the test starts, including the consent ask, before the operator clicks “They said yes”. This is on-device with OpenWhispr and the report is not saved without consent, but a hosted provider must not receive chunks before confirmation. Gate uploads on confirmation when MAI is implemented.
- The `/api/transcribe` route is unauthenticated and local-only. Do not deploy it as-is; add auth, rate limits, and a hosted provider for production.
- Browser fallback still follows the system default input and cannot use the selected device; the setup warning applies only to that mode.
- The local queue is serial; two channels can double the transcript lag.
- A dual-mono input produces duplicated per-channel lines. Check L/R match before interpreting speaker labels.
- `mail/` is shelved; do not deploy it.
- The live trace canvas only accumulates while levels change. In a static preview it shows one bar at the right edge; that is not a broken meter.
- Do not add fake AI suggestions to fill the live rail. The cue panel waits for the real loop.
- The project path contains spaces; quote paths.
