# Handoff: Sally Sells — prototype shell, call room, single-file export

## Table of Contents

- [Session Metadata](#session-metadata)
- [Current State Summary](#current-state-summary)
- [Codebase Understanding](#codebase-understanding)
- [Work Completed](#work-completed)
- [Pending Work](#pending-work)
- [Context for Resuming Agent](#context-for-resuming-agent)
- [Environment State](#environment-state)

---

## Session Metadata

- Last updated: 2026-12-05
- Branch: `freebuff/1d37386fd5227606a3534017` (cloud workspace); project `main` tracks `origin/main`
- Stack: Next.js 15.5 App Router, TypeScript (strict), Tailwind v4, Geist Sans + Geist Mono via `next/font`

## Current State Summary

The prototype has two surfaces behind one shell, plus a standalone HTML copy of the same
screens for reading outside the dev server:

| Route / file | Surface | State |
|---|---|---|
| `/` | **Call room** — transcript, what-to-say rail, transport | Layout built with fixture data; controls are not wired yet |
| `/lab` | **Audio test** — channels, meters, transcript, go/no-go report | Placeholder page only |
| `public/prototype.html` | Standalone copy of both surfaces | Static, self-contained, not generated from the app |

The user approved the split on 2026-12-02: calls and audio tests are separate places. The real
logo (`brand/logo-original.png`) is cropped to its tile and served from `public/logo.png` at
24px. There is no sidebar and no faux nav tabs; the top bar switch between `Call` and
`Audio test` is the whole navigation.

Both themes ship: light and dark, tuned as equals, with an OS default and a persisted manual
override.

On 2026-12-02 the call room moved from book-style transcript rows to **chat bubbles**, at the
user's request: their own lines are blue and right-aligned, the other person's are green and
left-aligned, so a glance tells you who said what. The transcript and the cue lines are both
larger, the rail widened to 380px, and the Record button is bigger and animated. See
**Design rules** below — several older constraints (16px transcript, 66ch measure, 6px radius,
"no cards") no longer apply.

The user could not read the dev-server preview comfortably in the Freebuff browser panel, so
`public/prototype.html` exists to be opened or downloaded directly. It is a hand-maintained
mirror, deliberately dependency-free: inline CSS, logo inlined as a base64 data URI, Geist
loaded from Google Fonts with a `ui-sans-serif` fallback, and a small inline script for the
theme toggle, the two-surface switch and the waveform bars. There is no React, no build step
and nothing to install — double-clicking it works.

## Codebase Understanding

- `app/layout.tsx` — fonts, pre-paint theme script (`data-theme` on `<html>`), `AppShell`.
- `app/globals.css` — the only token layer: `--page`, `--surface`, `--ink`, `--muted`,
  `--line`, `--accent`, plus the two bubble pairs `--you-bubble`/`--you-ink` and
  `--them-bubble`/`--them-ink`, for `:root`/`[data-theme="light"]` and `[data-theme="dark"]`,
  mapped into Tailwind with `@theme inline`. It also holds the shared keyframes
  (`bubble-pop`, `cue-pop`, `rec-ring`, `rec-dot`) and the `.bubble*`, `.transcript-row`,
  `.cue-pop`, `.record-button`, `.record-dot` classes.
- `components/AppShell.tsx` — top bar only: logo, `Call` / `Audio test` switch, call status,
  theme toggle. No sidebar; do not add one.
- `components/call/Transcript.tsx` — client component; renders one bubble per turn and
  scrolls the list to the newest turn on mount.
- `components/call/CueRail.tsx` — the "What to say" panel: three surface tabs with 20px
  semibold lines.
- `components/call/TransportBar.tsx` — timer, waveform, state, Record, Play last.
- `lib/fixtures.ts` — the scripted nine-turn demo call and three cues. This is sample copy,
  not recorded data.
- `public/logo.png` — 256px crop of the brand master, tile edge to tile edge, rounded mask.
- `public/prototype.html` — the standalone export. Same tokens, same measurements, same
  fixture copy as the app; edit it in the same pass as any UI change or it silently drifts.

**Design rules in force (updated 2026-12-02):**

- Black and white carry the chrome; `#5FF90B` stays the single brand accent (record button
  fill, live marker, live-bubble ring).
- Speaker colours are functional, not decoration: `#0A6CDF` with white text for **you**,
  green tint (`#E6FBD6` light / `#182A0F` dark) with theme ink for **them**. This is the one
  approved second colour; do not add another.
- Bubbles: 18px/1.45, 18px radius with a 6px tail on the sender's side, max `min(78%, 58ch)`,
  7px vertical gap. The live bubble carries a 1.5px accent ring.
- Cues: 22px, weight 600, 1.35 line height, inside a 12px-radius surface card. The cue labels
  stay mono 10.5px uppercase muted.
- Record: 52px tall, 10px radius, accent fill, black 8px dot that pulses plus a 10px halo
  ring. Play last sits at 44px.
- Everything else keeps hairlines, mono 11px uppercase labels, no gradients, no icon chips.
- All motion is `prefers-reduced-motion` aware.

## Work Completed

- Scaffolded Next.js App Router + TypeScript + Tailwind v4; `npm run build` passes.
- Token layer with light and dark themes, OS default, persisted toggle, no flash.
- Shared shell: real logo, two-surface switch, theme toggle, keyboard-focusable controls.
- Call room with a nine-turn sample call so the screen reads as a call in progress, now as
  alternating blue/green chat bubbles with a staggered pop-in.
- Cue rail rebuilt as three raised tabs with semibold lines, 380px wide, staggered in; the
  cue line is now 22px to the transcript's 18px, so what to say outweighs what was said.
- Record button enlarged to 52×~120px with a pulsing dot and halo ring; transport bar is 80px.
- Transcript auto-scrolls to the live turn on mount (the HTML mirror always did).
- Cropped the logo master to its tile and exported a 256px PNG; the old padded master made the
  mark illegible at 24px.
- Disabled the Next dev indicator so it stops covering the transport timer.
- `public/prototype.html` carries the same redesign: 95 KB, both surfaces, both themes, logo
  inlined, bubbles + cue tabs + animated record button. Verified in Chromium at 1440×900 in
  both themes — 9 bubbles, 3 cues, 18px bubble text at 18px radius, 22px/600 cue text, 52px
  record button, no horizontal overflow, transcript parked on the live turn, `Geist`
  resolving, theme toggle persisting to `localStorage.theme`.
- Diagnosed and cleared a dev-server outage: `/` and `/lab` were returning 500 with
  `Could not find the module \".../segment-explorer-node.js#SegmentViewNode\"` and
  `__webpack_modules__[moduleId] is not a function`. Cause: a stale `.next` cache left over
  from archiving, not application code. `rm -rf .next` and a restart restored 200s. Note:
  running `npm run build` against a live `next dev` also leaves the server 500ing — restart
  the dev server after a production build.
- Playwright (dev dependency) used for verification; Chromium lives in the home cache, so a
  fresh machine runs `npx playwright install chromium` first. The practical verification path
  is the full Cloud browser on the dev-server hostname, not local Playwright, because the VM
  lacks the Chromium shared libraries.
- Made a 10 s launch ad in the attached "Bold Flat Kinetic" style, entirely in `tmp/`:
  `tmp/launch-ad/` holds `render.py` (one `render(t)`, Pillow at 2x then downscale),
  `music.py` (synthesised 112 BPM bed), 300 frames, and `launch-ad.mp4` (1280×720, 30 fps,
  10.00 s, H.264 + AAC). Beat-synced cuts: mascot drop → hook → Listen/Coach/Reply → icon +
  name → phone hero → stat wipe → UI card → sign-off. `tmp/` is gitignored except for
  `launch-ad.mp4` and `poster.png`, which are tracked so the cut can be pulled from GitHub;
  the renderer, music script, fonts, venv and stills stay local. The ad is still an
  experiment, not a shipped asset; the phone screen uses `lib/fixtures.ts` copy and must be
  labelled a concept if it is ever published. The VM has no ffmpeg, browser, fonts or root,
  so the renderer runs from `tmp/launch-ad/.venv` (Pillow + imageio-ffmpeg, which bundles
  ffmpeg) with Nunito/Geist TTFs under `tmp/launch-ad/assets/`.

## Pending Work

1. **Audio test bench** (`/lab`): device and channel readout, two channel lanes with a
   −18→−6 dBFS target band and peak hold, live transcript, record start/stop, local playback,
   go/no-go report you can copy.
2. **Wire the call room**: `getUserMedia` + `SpeechRecognition`, timer, live level bars,
   record state, cue rail driven by stage, and bubble-level "speaking now" state. Handle mic
   denied, no device, and unsupported browser explicitly.
3. Then the audio go/no-go on a real phone-to-laptop call (the actual v1 gate).
4. `docs/SPEC.md` still describes the downstream cockpit; reconcile it when that surface
   starts, not before.
5. `public/prototype.html` must be re-mirrored whenever the call room or the bench changes,
   or it becomes a misleading artifact. Consider a small generator once the bench exists.

## Context for Resuming Agent

- No backend, accounts, database, or AI provider. Cues are scripted fixtures.
- The transport buttons (`Record`, `Play last`) are inert placeholders right now. Label them
  as such until wired; don't present them as working.
- Desktop only, 768px and up. No mobile layout.
- Green never carries light-mode text; on white it is a fill behind black type, a marker, a
  dot, or the live-bubble ring. The blue `#0A6CDF` is a bubble fill with white text only.
- Do not add a sidebar, nav tabs, or decorative icons; the minimal layout is the point.
- Dev server: `npm run dev` on `0.0.0.0:3000`. Verify with
  `curl -s -o /dev/null -w \"%{http_code}\" http://127.0.0.1:3000/`.
- If the app 500s with a React Client Manifest or `__webpack_modules__` error after a restore
  or a production build, delete `.next` first and restart `next dev`; the cache is disposable.
- Commit messages carry no AI attribution.

## Environment State

- Dependencies installed from `package.json` (no lockfile existed before this build;
  `package-lock.json` is now present and should be kept).
- Dev server running on `0.0.0.0:3000` with logs at `/tmp/next-dev.log`.
- `tmp/` holds the screenshot script, the mirror transform script, the image venv,
  `launch-ad/` (the motion-graphics ad and its venv), and rejected material; it is gitignored
  except `tmp/launch-ad/launch-ad.mp4` and `tmp/launch-ad/poster.png`, which `.gitignore`
  re-includes (the `tmp/*` → `!tmp/launch-ad/` → `tmp/launch-ad/*` → `!` pair). Latest screenshots: `tmp/shots/v2-light.png`,
  `tmp/shots/v2-dark.png` (standalone HTML), `tmp/shots/app-light.png`,
  `tmp/shots/app-dark.png` (Next app).
- `public/logo.png` is generated from `brand/logo-original.png`; regenerate from the master,
  never from the cropped copy. `public/prototype.html` embeds a copy of it, so re-embed after
  regenerating the logo.
- The `npx claude-code-templates` agent-bundle command the human pasted was never run; it is
  still their call whether the repo should carry `.claude/` agent definitions.
