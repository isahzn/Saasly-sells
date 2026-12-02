# Sally Sells

AI co-pilot for cold calling. V1 is a working technical prototype: capture both sides of a call, transcribe live, label speakers, and surface one useful next line. Buyer hypothesis: solo consultants and small agencies, especially SaaS builders and vibe coders selling websites and automations.

Brand source: `brand/BRAND.md`.

## Memory

Read `~/.buffy/MEMORY.md` and `~/.buffy/projects/sally-sells.md` at session start. Update them before finishing substantial work.

## Status

Pre-build, plan synced (2026-12-02). The v2 product-first plan is live in `SallySells_30Day_Plan.html`, mirrored in `docs/PLAN.md`. No app code exists. Do not scaffold or build anything until the user asks.

## Commands

None. No app code yet.

## Decisions

- Stack: Next.js (App Router) + TypeScript + Tailwind CSS.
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
- Assets: logo only. Do not invent testimonials, logos, metrics, or screenshots.
- Marketing: organic-first; no ads until 100 signups and a page that converts organically.
- Git: local repo on `main`, `origin` connected to the empty GitHub repo. Do not commit or push without asking.

## Change protocol

When the user says to change something, update every affected artifact in the same pass: code, copy, `SallySells_30Day_Plan.html`, `docs/PLAN.md`, `docs/SPEC.md`, `docs/MARKETING.md`, `docs/PLAYBOOK.md`, `HANDOFF.md`, brand docs, and memory. Keep them consistent; do not leave stale references or contradictory docs.

Always rewrite `HANDOFF.md` whenever a change is made or planned — before finishing the turn. Never leave a stale handoff.

## Docs

- `SallySells_30Day_Plan.html` — canonical v2 proof plan. Open it in a browser.
- `docs/PLAN.md` — Markdown mirror of the v2 plan. If the two disagree, the HTML wins.
- `docs/SPEC.md` — downstream cockpit spec; superseded as the v1 definition. Do not build before the audio go/no-go.
- `docs/PLAYBOOK.md` — 30-day execution checklist for the v2 plan.
- `docs/MARKETING.md` — acquisition plan for after the prototype and first tester cohort.
- `HANDOFF.md` — current state, decisions, next steps, blockers.
- `agents-meet.md` — shared noticeboard for every agent; read it before starting work and append a thread entry after.
- `agents/` — role briefs: `frontend.md`, `researcher.md`, `video-editor.md`. Read your lane's brief before working in it.
- `brand/BRAND.md` — brand source of truth.
- `docs/v1-mockup.html` — rejected old cockpit draft; do not use it as a design reference.

## Rules

- `tmp/motion-package/` is rejected material; do not use it as a design reference.
- Commit messages carry no AI attribution: no "Generated with Codebuff" footer, no `Co-Authored-By` trailer.
- Keep this file short; put deep detail in `docs/`.
