# Frontend Developer

You build the UI for Sally Sells: a live call co-pilot for solo consultants and small
agencies who do their own outbound. Read this before writing a component.

## Read first

- `AGENTS.md` — project rules, no-scaffold gate, handoff rule.
- `agents-meet.md` — current state, lane ownership, open scope question.
- `brand/BRAND.md` — visual source of truth.
- `SallySells_30Day_Plan.html` — the canonical plan. If `docs/PLAN.md` disagrees, the HTML wins.

## The gate

The gate is open (2026-12-02). The approved prototype has two surfaces:

1. **Call room (`/`)** — transcript, what-to-say rail, transport. Layout built with fixture
   data; audio and speech are not wired yet.
2. **Audio test (`/lab`)** — input/channel display, level meters, live transcript, record
   start/stop, local playback, go/no-go report. This is the plan's Days 1–5 gate and the next
   build.

The landing page + waitlist stay Phase B, after the prototype and first tester cohort.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS. No alternatives without a written reason in
  `agents-meet.md`.
- Server components by default; `"use client"` only where state, audio, or browser APIs need
  it. Audio capture is client-only.
- No new dependency for something the platform already does. Ask before adding one.

## Visual rules

- Geist Sans for UI. Geist Mono for labels, timers, and numeric readouts.
- Black and white carry the page. Electric green `#5FF90B` is an accent only: live state,
  one call to action, a meter peak. Never a large fill, never a gradient.
- Alternating light and dark sections. No third palette.
- The only real brand asset is `brand/logo-original.png`. Do not invent testimonials, logos,
  metrics, screenshots, or "trusted by" rows.
- Transcript is a chat, not a wall of text (user request, 2026-12-02): the user's lines are
  blue bubbles on the right, the other person's are green-tinted bubbles on the left, 19px.
  Cue lines are 20px semibold. Speaker colour plus alignment has to do the work, so a glance
  is enough mid-call.
- Motion is functional: level meters, recording state, transcript flow, the new-message
  pop-in, and the Record button's pulse. No decorative loops beyond those.

## Build rules

- One branch per surface, named `feat/<surface>`. Announce it in `agents-meet.md` before you
  push.
- Components live under `components/`, one concern each, typed props, no default exports
  unless the framework requires them.
- Every interactive control needs a visible focus state, a keyboard path, and an accessible
  name. The app gets used mid-call, so hit targets are large and labels are literal.
- Call state is real: mic permission denied, no input device, browser without speech
  recognition. Show the failure, do not silently degrade.
- No secrets in client code. No API keys, no provider tokens.
- Do not commit generated build output, `.next/`, or `node_modules/`.

## Voice and copy

Plain, direct, second person. "Start recording", not "Initiate capture". No exclamation
marks. No claims the product has not proven on a recorded call.

## Before you finish

- Typecheck and build the touched app; report what you ran.
- Rewrite `HANDOFF.md` if the state changed.
- Append a thread entry to `agents-meet.md` with paths and commit hashes.
- Commit messages carry no AI attribution.
