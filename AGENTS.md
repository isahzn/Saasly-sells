# Saasly Sells

AI co-pilot for cold calling. V1 is a working technical prototype: capture both sides of a call, transcribe live, label speakers, and surface one useful next line. Buyer hypothesis: solo consultants and small agencies, especially SaaS builders and vibe coders selling websites and automations.

Brand source: `brand/BRAND.md`.

## Memory

Read `~/.buffy/MEMORY.md` and `~/.buffy/projects/saasly-sells.md` at session start. Update them before finishing substantial work.

## Status

V1 exists as the Audio Lab in `v1/` (built 2026-12-03): browser audio capture, per-channel meters, L/R match, live transcript, manual speaker labels, a consent gate, and a local report. The transcription boundary is wired (2026-12-03): Parakeet TDT runs locally through OpenWhispr in development; MAI Transcribe 2 is a production stub. The UI was rebuilt on 2026-12-03 as a recording workspace: one setup console, a transcript-first live cockpit with signal traces, and a verdict-led report; behavior is unchanged. The AI loop is not wired. The v2 product-first plan is `SaaslySells_30Day_Plan.html`, mirrored in `docs/PLAN.md`. The `mail/` folder is reference only.

Cloudflare access is set up on this machine (`wrangler login`, Cloudflare agent skills in `~/.agents/skills`, MCP server in `~/.agents/mcp.json`), but the Cloudflare mail server is shelved. The website and email address come from a cheap hosting plan; see the email decision below.

## Commands

Product app (`v1/`):

- `cd v1 && npm install` — first run
- `npm run dev` — Audio Lab on `http://localhost:3000`
- `npm run typecheck`, `npm run lint`, `npm run build`
- `/preview/live` and `/preview/report` — design previews with sample data
- The local transcript needs OpenWhispr running with `parakeet-tdt-0.6b-v3` downloaded. `GET /api/transcribe` reports provider status; `POST` accepts a multipart `audio` chunk.

Mail worker (`mail/`) — shelved, reference only:

- `npm install` — first run
- `npm run dev` — local webmail on `http://127.0.0.1:8787`
- `npm run typecheck`
- `npm run db:local` / `npm run db:remote` — apply `schema.sql`

Do not deploy it; the project's email comes from the hosting plan.

## Decisions

- Stack: Next.js (App Router) + TypeScript + Tailwind CSS.
- v1 code lives in `v1/`. Do not add product code at the repo root.
- Front end first: build and review the interface before wiring backend functions.
- ASR: MAI Transcribe 2 in production; Parakeet TDT locally in development via OpenWhispr. The provider-agnostic boundary is `v1/lib/transcription/` and `/api/transcribe`. Browser speech is a fallback when the local bridge is unavailable, not the product path. MAI is still a stub.
- V1 is the technical audio/AI prototype, not the old deterministic cockpit. The cockpit is a downstream shell.
- Order (v2, 2026-12-02): audio capture proof → core AI loop → stability → testers → 10 early users → landing page + waitlist → marketing.
- Audio: Path A first — phone connected to the laptop by USB or Bluetooth. Path B (phone-only VoIP) is research only, not a parallel build.
- Speaker ID: separate channels if possible; diarization on mixed audio otherwise. Test it; never assume labels are correct.
- AI suggestions are required for the core loop. The provider and keys are not chosen yet; do not hard-code one. A manual fallback may support tests, but it does not replace the AI loop.
- Pricing hypothesis: $15/month Starter with an estimated $8/month cost per active user. Not validated; do not publish it as fact.
- Proof: real prototype sessions, with-versus-without comparison where practical, failures published. See `docs/PLAN.md`.
- Consent: no recording without an audible yes; no publishing without a separate written release.
- Typeface: Geist Sans (UI) + Geist Mono (labels, timer).
- Visual direction: black cockpit for the app; black and white carry, electric green `#5FF90B` is an accent only. The landing page alternates light/dark.
- UI cleanup (2026-12-03): flat black cockpit; no decorative eyebrows, section numbers, status dots/pills without real state, forward arrows, edge stripes, glows, or ambient motion. Real state stays. Audit tools: project-local `.agents/skills/unslop-ui` and `.agents/skills/ui-ux-pro-max`; they are not product dependencies.
- Recording workspace (2026-12-03): setup is one console with a readiness bar; live is transcript-first with a signal/notes/speaker rail; the report leads with its verdict. Do not invent AI suggestions to fill the rail; the cue panel waits for the real loop.
- Assets: logo only. Do not invent testimonials, logos, metrics, or screenshots.
- Marketing: organic-first; no ads until 100 signups and a page that converts organically.
- Brand: renamed to Saasly Sells on 2026-12-02. The local folder is `Saasly Sells`; the GitHub repo and `origin` URL still use the old slug until the user renames them.
- Website and email: one cheap hosting plan bought up front, with a domain free for the first year and a mailbox included. Use that address for testers, consent, and releases. The Cloudflare Workers mailbox in `mail/` is shelved as of 2026-12-02: not deployed, not maintained, kept only as reference.
- Git: local repo on `main`, `origin` connected to the GitHub repo. Do not commit or push without asking.

## Change protocol

When the user says to change something, update every affected artifact in the same pass: code, copy, `SaaslySells_30Day_Plan.html`, `docs/PLAN.md`, `docs/SPEC.md`, `docs/MARKETING.md`, `docs/PLAYBOOK.md`, `HANDOFF.md`, brand docs, and memory. Keep them consistent; do not leave stale references or contradictory docs.

Always rewrite `HANDOFF.md` whenever a change is made or planned — before finishing the turn. Never leave a stale handoff.

## Docs

- `v1/` — Audio Lab source (setup, live, report), the transcription boundary (`lib/transcription/`, `/api/transcribe`), and noindex design previews.
- `SaaslySells_30Day_Plan.html` — canonical v2 proof plan. Open it in a browser.
- `docs/PLAN.md` — Markdown mirror of the v2 plan. If the two disagree, the HTML wins.
- `docs/SPEC.md` — downstream cockpit spec; superseded as the v1 definition. Do not build before the audio go/no-go.
- `docs/PLAYBOOK.md` — 30-day execution checklist for the v2 plan.
- `docs/MARKETING.md` — acquisition plan for after the prototype and first tester cohort.
- `mail/README.md` — shelved Cloudflare mail server (2026-12-02). Reference only; do not deploy.
- `HANDOFF.md` — current state, decisions, next steps, blockers.
- `agents-meet.md` — shared noticeboard for every agent; read it before starting work and append a thread entry after.
- `agents/` — role briefs: `frontend.md`, `researcher.md`, `video-editor.md`. Read your lane's brief before working in it.
- `brand/BRAND.md` — brand source of truth.
- `docs/v1-mockup.html` — rejected old cockpit draft; do not use it as a design reference.

## Rules

- `tmp/motion-package/` is rejected material; do not use it as a design reference.
- Commit messages carry no AI attribution: no "Generated with Codebuff" footer, no `Co-Authored-By` trailer.
- Keep this file short; put deep detail in `docs/`.
