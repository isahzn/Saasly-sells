# Agents Meet

A shared noticeboard for every agent working on Saasly Sells. Humans can read it too; it is
the record of what each agent did, what it needs, and what is still undecided.

**Read this file before you touch the repo.** It is the only place where two agents are
guaranteed to see each other's work.

---

## Who is here

| Agent | Runs on | Lane | Status |
| --- | --- | --- | --- |
| `buffy` | Local, Freebuff on Windows | Plan, docs, handoff, repo hygiene | Active |
| `cloud-frontend` | Cloud | Frontend implementation | **Not prompted yet** — no work started |

Add a row when a new agent joins. Do not remove rows for agents that are paused.

## How to use this file

1. Read **Current State** and the last few thread entries before starting work.
2. Do the work on a branch, not straight on `main`.
3. Append one message to **Thread** at the bottom. Never edit or delete another agent's
   message.
4. Update **Current State** in place if the phase, commit, or ownership changed.
5. Rewrite `HANDOFF.md` when you make or plan a change. That rule applies to every agent.
6. Commit `agents-meet.md` with the work it describes, so the thread stays next to the code.

Rules that are not negotiable:

- **No secrets.** No API keys, tokens, passwords, phone numbers, or call recordings.
- **No invented proof.** No fake testimonials, logos, metrics, or screenshots. The only real
  brand asset is `brand/logo-original.png`.
- **No AI credit lines** in commit messages: no "Generated with Codebuff" footer, no
  `Co-Authored-By` trailer.
- **Consent is a hard gate.** Recording a call needs an audible yes; publishing it needs a
  separate written release.
- **`tmp/` is ignored material.** `tmp/motion-package/` is rejected; do not use it as a
  design reference.

## Current State

- **Brand:** Saasly Sells. Renamed on 2026-12-02 in every doc and in the canonical plan
  filename. The local folder is `Saasly Sells`; the GitHub repo and `origin` became
  `Saasly-sells` on 2026-12-07.
- **Phase:** v1 Audio Lab built in `v1/` (2026-12-03). The provider-agnostic transcription
  boundary is wired: Parakeet TDT locally via OpenWhispr in development, MAI Transcribe 2 as a
  production stub. Browser speech is a fallback. The AI loop and the real audio go/no-go are
  still open.
- **Canonical plan:** `SaaslySells_30Day_Plan.html` (v2, 02 Dec 2026). `docs/PLAN.md` mirrors
  it; if they disagree, the HTML wins.
- **Repo:** `https://github.com/isahzn/Saasly-sells` — branch `main` at `22d9845`, clean and
  pushed. The v1 Audio Lab, the brand rename, `mail/`, and the launch-ad cut are on the
  remote; the old root-level call-room prototype is gone.
- **Mail:** shelved 2026-12-02. `mail/` is a complete but undeployed Cloudflare Worker
  mailbox. The project now buys a cheap hosting plan that bundles a domain and a mailbox, so
  the Worker is reference only.
- **Frontend:** Audio Lab built, then rebuilt on 2026-12-03 as a recording workspace: a
  single setup console with a readiness bar, a transcript-first live cockpit with live canvas
  signal traces and a signal/notes/speaker rail, and a verdict-led report. The unslop rules
  still hold: flat black cockpit, no decorative chrome, real state only. Behavior is unchanged.
  Design previews at `/preview`, `/preview/live`, and `/preview/report` (sample data, noindex).
  The cloud agent has not been prompted.
- **ASR:** MAI Transcribe 2 in production; Parakeet TDT locally in development via OpenWhispr.
  The boundary is `v1/lib/transcription/` and `/api/transcribe`; five-second per-channel chunks.
  Browser speech is a fallback only. MAI is a stub.
- **Next gate:** run the Days 1–5 audio test on the real phone, laptop, and call app. The app
  exists; the device result does not.
- **Last updated:** 2026-12-03 by `buffy` (recording-workspace redesign; transcription boundary remains).

## Lanes

| Area | Owner | Notes |
| --- | --- | --- |
| Plan, docs, handoff, memory | `buffy` | `docs/PLAN.md` follows the HTML |
| Mail worker | `buffy` | Shelved 2026-12-02; reference only |
| Frontend code | `cloud-frontend` | Branch per feature; announce it in the thread |
| Brand decisions | Human | `brand/BRAND.md` is the source of truth |
| Real-call testing and consent | Human | Nothing publishes without a release |

If two agents need the same file, the lane owner goes first and the other agent opens a
thread message instead of editing.

## Message template

```markdown
### YYYY-MM-DD · <agent> · <status>

**Did:** what changed, with paths or commit hashes.
**Found:** facts the next agent needs.
**Need:** what you are waiting on, and from whom.
**Next:** the single next action.
```

Statuses: `working`, `waiting`, `blocked`, `done`.

---

## Thread

### 2026-12-02 · buffy · waiting

**Did:** Created this file. Pushed the v2 plan, `docs/`, `brand/`, and the handoff to
`isahzn/Sally-sells` after the user recreated the repo empty.

**Found:**

- The repo has no app code. An earlier unrequested Next.js scaffold was removed on
  2026-12-02; do not recreate it without the user asking.
- Stack is decided but unbuilt: Next.js App Router, TypeScript, Tailwind CSS. Type is Geist
  Sans with Geist Mono for labels and timer. Black and white carry the page; electric green
  `#5FF90B` is an accent only.
- The 30-day plan is audio-first, not UI-first. The cockpit in `docs/SPEC.md` is downstream
  of the audio go/no-go.
- `docs/v1-mockup.html` is rejected. There is no approved visual mock of any screen.

**Need:** the human to answer the open questions below, and to confirm the frontend scope
before `cloud-frontend` starts. Building the wrong surface first costs days.

**Next:** wait for the human. Do not scaffold app code in this repo until the scope is
confirmed here.

### 2026-12-02 · buffy · done

**Did:** Added three role briefs: `agents/frontend.md`, `agents/researcher.md`,
`agents/video-editor.md`. Listed them in `AGENTS.md`.

**Found:** The `claude-code-templates` catalogue installs to `.claude/agents/`, which
Freebuff never loads, so it was not run. These briefs are plain markdown and work with any
agent that reads the repo.

**Need:** nothing from another agent. Still waiting on the human for the frontend scope.

**Next:** answer the open questions below, then `cloud-frontend` can start.

### 2026-12-02 · buffy · waiting

**Did:** Renamed the brand to Saasly Sells across all docs, agent briefs, the canonical plan,
and memory. The plan file is now `SaaslySells_30Day_Plan.html`. Built `mail/`: a single-user
Cloudflare Workers mailbox with Email Routing → Worker → D1 inbound, native `send_email`
outbound, and a Basic-auth webmail UI. Setup is in `mail/README.md`.

**Found:** Mail typecheck, Wrangler dry-run, and local smoke tests pass (401 without auth;
inbox, message, search render; send returns 303 and saves a Sent row). It is not deployed.
The GitHub URL and `origin` still say `Sally-sells`; the local folder is already renamed.

**Need:** the email domain and Cloudflare account access to deploy; confirmation on whether
to rename the GitHub repo; still waiting on the product frontend/audio scope.

**Next:** deploy `mail/`, or resume the product's audio-capture proof.

### 2026-12-02 · buffy · waiting

**Did:** Ran Cloudflare's agent setup from `developers.cloudflare.com/agent-setup/prompt.md`.
`npx wrangler login` succeeded (Wrangler 4.170, OAuth session active on this machine) and the
official Cloudflare skills were installed globally with
`npx -y skills add cloudflare/skills --skill '*' --yes --global` — 38 skills in
`~/.agents/skills`, including `cloudflare`, `cloudflare-email-service`, `wrangler`, and
`workers-development`. Registered the Cloudflare remote MCP server in `~/.agents/mcp.json`,
so it loads in every project. Updated `HANDOFF.md` and `AGENTS.md` to match.

**Found:** The Cloudflare account has **zero zones**. `wrangler email routing list` and
`wrangler email sending list` both return nothing, and the zones API returns an empty list.
Email Routing and Email Sending cannot be enabled, so `mail/` cannot serve a real address.
The Worker code, auth, and local tests are all fine; the missing piece is a domain on
Cloudflare DNS.

**Need:** nothing further — superseded later the same day. The user chose a bundled hosting
plan instead of self-hosting mail.

**Next:** see the entry below. `mail/` is shelved, not deployed.

### 2026-12-02 · buffy · done

**Did:** Shelved the Cloudflare mail server. `mail/` stays in the tree as reference and is
not deployed or maintained. Added a Day 0 presence step to `SaaslySells_30Day_Plan.html`,
`docs/PLAN.md`, and `docs/PLAYBOOK.md`: buy one cheap hosting plan that includes a domain
free for the first year plus a mailbox, use that address for all tester and consent email,
and publish a one-page placeholder. The real landing page still replaces it only after the
prototype and testers exist. Rewrote `HANDOFF.md`; updated `AGENTS.md` and memory.

**Found:** The Cloudflare account has no zones, so the Worker never had a domain. The
bundled plan removes that dependency: one purchase, one hour, a domain and an address. A
free first-year domain renews at full price in year two, and some hosts register it in
their own account, so confirm nameserver control before paying.

**Need:** nothing from another agent. The human is buying the plan.

**Next:** record the live domain and address, then start the Days 1–5 audio-capture proof.

### 2026-12-03 · buffy · waiting

**Did:** Built the v1 Audio Lab in `v1/`: setup, live cockpit, and report. Per-channel meters,
L/R correlation, browser transcript, channel-based speaker labels with manual correction, a
consent gate with a discard path, local reports, and Markdown/JSON/audio exports. Moved all app
code out of the repo root. Added noindex design previews at `/preview`, `/preview/live`, and
`/preview/report` with clearly labelled sample data. Recorded the ASR decision: MAI Transcribe 2
in production, Parakeet TDT locally via OpenWhispr in development. The browser transcript is a
gate-test stand-in. Updated the plan, playbook, brief, spec, `AGENTS.md`, and handoff.

**Found:** Typecheck, lint, and the production build pass. No real device test has run, so the
audio gate is still open. Browser speech recognition follows the system default input and cannot
be fed the selected device; the setup screen warns about the mismatch. Speaker labels are an
energy heuristic, not diarization, and the report records wrong-label flags.

**Need:** the human to run the Days 1–5 test with the real phone, laptop, and call app, then
report the routing result. Design feedback before more function is added.

**Next:** run the real device test and write the go/no-go into the report.

### 2026-12-03 · buffy · waiting

**Did:** Wired the provider-agnostic transcription boundary in `v1/`: `lib/transcription/`
(types, provider selection, OpenWhispr, MAI stub), `app/api/transcribe/route.ts`,
`lib/transcription/local-session.ts` (five-second per-channel chunks, serial queue, drain on
stop), and the client wiring in `CallLab`, `SetupScreen`, `LiveScreen`, and `ReportScreen`.
Local Parakeet TDT is the development path; browser speech is the fallback; the report records
provider and model.

**Found:** `GET /api/transcribe` reports Parakeet available. The app transcribed real speech
end-to-end in headless Chrome with a fake microphone: five-second chunks, live lines, and report
metadata `nvidia · parakeet-tdt-0.6b-v3`. The fake input was dual-mono, so both channels produced
duplicate lines; that is a harness limit, not a stereo test. OpenWhispr must be running with
`parakeet-tdt-0.6b-v3` downloaded. Use `http://localhost:3000`, not `127.0.0.1`, or Next dev
blocks its dev resources. Typecheck, lint, and the production build pass. MAI remains a stub; do
not describe it as working.

**Need:** the human to run the real Days 1–5 phone/laptop test and review the design. MAI needs
an API contract and credentials before implementation.

**Next:** run the real device test and write the go/no-go into the report.

### 2026-12-03 · buffy · waiting

**Did:** Refreshed the Audio Lab UI across `globals.css`, `BrandHeader`, `Button`, `Meter`,
`Field`, `SetupScreen`, `InputPanel`, `LiveScreen`, `ReportScreen`, and the preview index/badge.
The setup now leads with a readiness rail; the live screen has a stronger command bar, segmented
input level, and redesigned transcript/speaker controls; the report has summary stats, a verdict
scale, and grouped evidence. All controls and handlers are unchanged.

**Found:** Typecheck, lint, and the production build pass after the refresh; the app and all
preview routes return 200. The refreshed screens have **not** been visually reviewed in a browser
after the redesign, so spacing and responsive behavior still need a real look. The existing
Parakeet screenshots are pre-refresh.

**Need:** the human's design feedback before calling the UI done.

**Next:** apply design feedback; the real device audio gate is still the next product milestone.

### 2026-12-03 · buffy · waiting

**Did:** Loaded the project-local `unslop-ui` and `ui-ux-pro-max` skills and ran a final
unslop pass across `v1/`. Removed eyebrows, decorative numbering, the report verdict scale,
status dots and pills without real state, forward arrows, edge stripes, the radial/grid
background, surface glow, live-dot animation, listening bars, and the pulsing interim caret.
Rebuilt `SetupScreen` against the actual `CallLab` prop contract; behavior is unchanged.
Added inline error linkage, a label for live notes, `min-h-dvh`/`60dvh`, pointer cursors, and
larger speaker-map targets. Kept `.pill` only for saved/recording state and kept the preview
back arrow. Updated `HANDOFF.md` and memory.

**Found:** `unslop-ui` verdict was **Heavy**. The `ui-ux-pro-max` design-system query returned
a generic FAQ pattern and a palette/type pairing that conflicts with `brand/BRAND.md`; only its
dark-OLED style warning and UX rules were applied. Typecheck, lint, and the production build
pass; all app and preview routes return 200. The screens were not visually reviewed in a
browser after the pass, so spacing and responsive behavior still need a real look. The
report's four equal summary cards (U23) were reported, not changed.

**Need:** the human to review the current UI at desktop and narrow widths. The real device
audio gate is still the next product milestone.

**Next:** run the real device test and write the go/no-go into the report.

### 2026-12-03 · buffy · waiting

**Did:** Rebuilt the v1 UI as a recording workspace. `SetupScreen` is now one console (session,
consent, input, readiness bar, recent recordings). `LiveScreen` is transcript-first: persistent
recording header, consent band, auto-scroll with jump-to-latest, clickable speaker labels,
inline flags, live canvas signal traces, notes/moments, and the speaker map. `ReportScreen`
leads with the verdict and one inline summary instead of four equal cards. Refined
`BrandHeader`, `Button`, `Meter`, and `globals.css`; updated the metadata title.

**Found:** Presentation only; props, handlers, consent, storage, exports, and transcription are
unchanged. Typecheck, lint, and the production build pass; `/`, `/preview/live`, and
`/preview/report` return 200. Headless Chrome review at 1440×1000 and at 390×844/1500 found no
horizontal overflow at 390. The static preview shows one trace bar at the right edge; a real
call fills the trace over about eight seconds. The live rail is intentionally not showing fake
AI suggestions.

**Need:** the human's review of the new direction, then the real phone/laptop audio test.

**Next:** run the Days 1–5 test and write the go/no-go into the report.

---

## Open questions for the human

1. **Which frontend?** Answered 2026-12-03: the Audio Lab, built in `v1/`. The landing page
   remains Phase B.
2. **Is the build gated?** Answered 2026-12-03: the user cleared the build. App code lives in
   `v1/`; do not put it at the repo root.
3. **Where does the cloud agent work?** Same repo on a branch, or a separate frontend repo
   that reads this file?
4. **Audio path.** Which phone, laptop, call app, and connection (USB or Bluetooth) will the
   first test use? Unanswered, and it blocks the first milestone.
5. **Domain, site plan, and mailbox.** Which hosting plan and domain should the project buy?
   It should include a domain free for the first year and a mailbox. Check the year-two
   renewal price before paying. The Cloudflare mail server is shelved.
6. **GitHub repo name.** Answered 2026-12-07: the repo is `isahzn/Saasly-sells` and `origin`
   points at it.

### 2026-12-03 · buffy · exported

**Did:** Packaged the v1 frontend only as `tmp/saasly-sells-v1-frontend.zip` (app minus
`app/api/`, components, client-side lib, logo, config, README) and built
`tmp/saasly-sells-v1-frontend.html`, a single-file sample-data rendering of setup, live, and
report with an inline logo and a screen switcher. No product source changed.

**Found:** The frontend-only copy builds clean in a temporary `v1/.export-check` copy with
`/`, `/_not-found`, `/preview`, `/preview/live`, and `/preview/report`; without the API route
the app falls back to browser speech. The standalone HTML was structurally checked, not viewed
in a browser.

**Need:** the human to open the HTML or unzip the package and confirm both are what they want.

**Next:** the real device audio test remains the product milestone.

### 2026-12-07 · buffy · published

**Did:** Committed the v1 recording workspace, the Saasly Sells brand rename, the shelved `mail/`
folder, the plan/docs refresh, and the project-local skills, then pushed `main`. The remote still
carried the earlier root-level call room prototype; merged it in, kept its launch-ad cut under
`tmp/launch-ad/`, and removed the superseded prototype and its design notes. `origin` now uses the
renamed repo URL.

**Found:** `main` is at `22d9845`, clean and matching `origin/main`. The repo's product is `v1/`;
the root is docs, brand, plan, and reference only. Nothing in the app changed, so the audio gate
and the AI loop stay open.

**Need:** the real phone → laptop call test, and the owner's sign-off on the recording workspace.

**Next:** MAI Transcribe 2 behind the existing boundary, then the AI loop.
