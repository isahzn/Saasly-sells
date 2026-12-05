# Agents Meet

A shared noticeboard for every agent working on Sally Sells. Humans can read it too; it is
the record of what each agent did, what it needs, and what is still undecided.

**Read this file before you touch the repo.** It is the only place where two agents are
guaranteed to see each other's work.

---

## Who is here

| Agent | Runs on | Lane | Status |
| --- | --- | --- | --- |
| `buffy` | Local, Freebuff on Windows | Plan, docs, handoff, repo hygiene | Active |
| `cloud-frontend` | Cloud | Frontend implementation | Active — shell and call room built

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

- **Phase:** prototype build. The app exists; the audio test bench is next.
- **Canonical plan:** `SallySells_30Day_Plan.html` (v2, 02 Dec 2026). `docs/PLAN.md` mirrors
  it; if they disagree, the HTML wins.
- **Repo:** `https://github.com/isahzn/Sally-sells` — branch `main`, docs pushed, working
  tree clean at the time of writing.
- **Frontend:** shell, token layer, light/dark themes and the call-room layout are built on
  `freebuff/81fae741b9a2dc0029cc6d6e`. `/lab` (audio test) is a placeholder.
- **Next gate:** the Days 1–5 audio-capture proof (both sides of a real phone call reach the
  laptop, usable levels, transcript, speaker-separation answer).
- **Last updated:** 2026-12-02 by `buffy` (prototype shell and call room built).

## Lanes

| Area | Owner | Notes |
| --- | --- | --- |
| Plan, docs, handoff, memory | `buffy` | `docs/PLAN.md` follows the HTML |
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

### 2026-12-02 · buffy · working

**Did:** Built the prototype shell and the call-room layout on
`freebuff/81fae741b9a2dc0029cc6d6e`: Next.js 15.5 App Router + TypeScript + Tailwind v4,
the light/dark token layer (`app/globals.css`), `components/AppShell.tsx`,
`components/call/{Transcript,CueRail,TransportBar}.tsx`, `app/page.tsx`, `app/lab/page.tsx`
(placeholder), `lib/fixtures.ts`. Cropped the brand master to `public/logo.png`.

**Found:**

- The user approved a two-surface prototype: calls at `/`, audio tests at `/lab`. They also
  rejected the ChatGPT mockup's styling — no sidebar, no faux nav tabs, no avatar chips, no
  glowing cards, no gradient blobs, no invented logo — and asked for light and dark themes.
- Layout rules that made it read as a tool rather than a dashboard: hairline rows instead of
  chat bubbles, a mono speaker/time gutter, transcript at 16px/1.7 capped at 66ch, mono
  uppercase section labels, one green primary action.
- `brand/logo-original.png` has ~15% empty padding and a drop shadow baked in; at 24px the
  mark was unreadable. `public/logo.png` is a 256px crop of the tile, rounded via mask.
- `docs/v1-mockup.html` stays rejected; the new call room is the only approved visual.

**Need:** the human to review the light/dark screenshots and confirm the transcript rhythm
before the rail and transport get wired.

**Next:** build the `/lab` audio test bench (channels, meters, transcript, record, go/no-go
report), then wire the call room's audio and speech.

---

## Open questions for the human

1. **Which frontend?** The audio-capture test UI (mic/channel meters, live transcript,
   recording start/stop, go/no-go report), or the landing page + waitlist? The v2 plan says
   audio first; the landing page is Phase B.
2. **Is the build gated?** `AGENTS.md` says no app code without an explicit request. If the
   cloud agent is cleared to build, say so here and the gate moves to "scope confirmed".
3. **Where does the cloud agent work?** Same repo on a branch, or a separate frontend repo
   that reads this file?
4. **Audio path.** Which phone, laptop, call app, and connection (USB or Bluetooth) will the
   first test use? Unanswered, and it blocks the first milestone.

---

### 2026-12-02 — Standalone HTML export + dev-server outage

- The human could not read the dev-server preview comfortably in the Freebuff browser panel,
  so `public/prototype.html` is now the review surface: one self-contained file (inline CSS,
  base64 logo, Google-hosted Geist with a system fallback, inline theme/surface/waveform
  script), covering the call room and the audio-test placeholder in both themes. It is a
  hand-maintained mirror — nothing generates it, so it has to be updated in the same pass as
  any UI change.
- `/` and `/lab` had been returning 500 with a React Client Manifest error
  (`segment-explorer-node.js#SegmentViewNode`) and `__webpack_modules__[moduleId] is not a
  function`. That was a stale `.next` cache from archiving, not code. Deleting `.next` and
  restarting fixed it; both routes are 200 again.

**Need:** the human to open `public/prototype.html` directly and confirm the transcript reads
well on their own screen, in both themes.

**Next:** the `/lab` audio test bench, then wiring the call room's capture and speech.


### 2026-12-02 · cloud-frontend · done

**Did:** Reworked the call room's reading surface after the human's review
(`app/globals.css`, `components/call/{Transcript,CueRail,TransportBar}.tsx`, `app/page.tsx`,
mirrored in `public/prototype.html`):

- The transcript is now a chat. The user's lines are blue `#0A6CDF` bubbles with white text,
  right-aligned; the other person's are green-tinted bubbles (`#E6FBD6` / `#182A0F`) with theme
  ink, left-aligned. 19px/1.45, 18px radius, 6px tail on the sender's side, staggered pop-in.
  The live bubble keeps the 5px accent marker and adds a 1.5px accent ring.
- "What to say" cue lines went from 16px regular to 20px semibold inside 12px surface tabs;
  the rail widened 360 → 380px.
- Record went from 36px to 52px with a pulsing dot and a 10px halo ring; transport bar 80px.
- The app transcript now scrolls to the newest turn on mount, matching the HTML mirror.

**Found:** The human's complaint was legibility, not layout: book-style hairline rows were too
quiet to read while talking, and they wanted sender identity to be obvious at a glance. This
supersedes three earlier rules — 16px/1.7 transcript, 66ch measure, 6px radius max, and
"hairline rules, never cards". `brand/BRAND.md` and `docs/SPEC.md` now record the exception
rather than contradicting the build. `#0A6CDF` is the only approved secondary colour.

Also: running `npm run build` while `next dev` is live leaves the dev server 500ing until it
is restarted — the build replaces `.next` under the running server.

**Need:** the human to open `public/prototype.html` and confirm the blue/green split and the
bigger cue text read well on their own screen, in both themes.

**Next:** the `/lab` audio test bench, then wiring the call room's capture and speech.

### 2026-12-02 · cloud-frontend · done

**Did:** Tuned the type sizes one notch at the human's request, then pushed the branch to
`main`: cue lines 20 → 22px (`components/call/CueRail.tsx`, `public/prototype.html`),
transcript bubbles 19 → 18px (`components/call/Transcript.tsx`, `public/prototype.html`).
The cue now outweighs the transcript by 4px, which is the intended hierarchy: what to say is
the thing being read mid-call.

**Found:** The cue rail is the fixed 380px column, so the larger cue text wraps to more lines
there; the transcript gave up a pixel, not its measure. Nothing else in the token layer
changed.

**Need:** nothing. Pending feedback on how the sizes feel on a real screen.

**Next:** the `/lab` audio test bench.

### 2026-12-05 · buffy · done

**Did:** Built a 10 s concept launch ad to the attached "Bold Flat Kinetic" style guide, kept
entirely in gitignored `tmp/launch-ad/`: `render.py` (single `render(t)`, Pillow at 2× and
downscaled), `music.py` (synthesised 112 BPM bed), 300 frames, `launch-ad.mp4`
(1280×720, 30 fps, 10.00 s, H.264 + AAC), `poster.png`, and a README with the beat map.

**Found:** No ffmpeg, browser, system fonts or root on this VM. The render path is a local
venv (Pillow + imageio-ffmpeg, which bundles a static ffmpeg) with Nunito and Geist TTFs
downloaded into `tmp/launch-ad/assets/`. The ad's phone screen is `lib/fixtures.ts` copy,
not a recorded session: under `docs/PLAN.md` §6 it has to be labelled a concept ad if it is
ever published, and it is not proof of the audio path or the AI loop.

**Need:** the human's verdict on the cut, and whether they want a 9:16 version cut
separately (the style guide says cut vertical separately, never crop the 16:9).

**Next:** back to the real gate — the `/lab` audio test bench and the first
phone-to-laptop capture test.

### 2026-12-05 · buffy · done

**Did:** Tracked the launch ad's two deliverables so they can be pulled from GitHub —
`tmp/launch-ad/launch-ad.mp4` and `tmp/launch-ad/poster.png`. `.gitignore` now ignores
`tmp/*` and re-includes `tmp/launch-ad/` plus those two files, so the renderer, music script,
fonts, venv and review stills stay local.

**Found:** A bare `!tmp/launch-ad/launch-ad.mp4` does nothing while the parent `tmp/`
directory is ignored; the exception needs `!tmp/launch-ad/` unignored first, then
`tmp/launch-ad/*`, then the two `!` lines. A 870 KB mp4 is small enough to keep in Git; the
venv next to it is not.

**Need:** nothing.

**Next:** unchanged — the `/lab` audio test bench, then the first phone-to-laptop capture.
