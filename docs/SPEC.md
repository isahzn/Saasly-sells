# Saasly Sells — V1 Prototype Spec

Status: **downstream reference** (superseded as the v1 definition on 2026-12-02).

> The v2 plan (`SaaslySells_30Day_Plan.html`, mirrored in `docs/PLAN.md`) makes the first milestone an audio-capture proof: both sides of a real call reach the laptop, speakers can be labelled, and one useful suggestion can be returned with measurable latency. This cockpit spec now describes the downstream app shell, not the first build. Do not build it until the audio go/no-go passes.
>
> **2026-12-03:** the first build is the Audio Lab in `v1/`, not this cockpit. It uses the provider-agnostic boundary (`v1/lib/transcription/`, `/api/transcribe`): Parakeet TDT via OpenWhispr in development and MAI Transcribe 2 in production (stub). Browser speech is a fallback. The browser-only transcription section below describes the downstream cockpit, not the Audio Lab.

## Assumptions (correct these before build)

The product brief has not been supplied. This spec makes the smallest set of decisions that produces a recordable prototype:

1. It is a **browser app** used on a laptop, next to the call.
2. Audio comes from the **default microphone**; the phone is on speaker, or call audio is routed with a loopback device.
3. Calls are **English**, 5–10 minutes, B2B services.
4. **One user, local only**: no login, no database, no sync.
5. Cues are **deterministic** (templates + keyword triggers). No LLM, no API keys.
6. The prototype exists to produce a **real recorded call**; publishing waits for the landing page.

## 1. What v1 is

A local-first web app that sits beside a live cold call and helps in the moment. It listens, shows what was just said, tracks where the call is, and puts one next line on screen: the question to ask, the objection response, or the close. After the call it writes the debrief and the follow-up email.

It is built for one person — the founder — to use on real calls and record himself using it. No login, no database, no billing, no landing page.

**One sentence:** Saasly listens to the call and tells you what to say next while there is still time to say it.

## 2. Why the prototype comes first

- The product's only proof is a real call going better. That has to exist before there is anything to market.
- The landing page has to describe something real. Writing it first risks describing a product that changes when it is built.
- The founder needs reps with the tool to learn what the cue engine should actually say.
- The recording becomes the raw material for every later asset: teaser, shorts, demo, proof sheet.

## 3. The scenario it must nail

A 5–10 minute cold call, recorded in one take:

1. He enters a real prospect and the reason for calling. 40 seconds.
2. Clicks **Start call**. The app listens.
3. He runs the call. The transcript fills; the cue card changes at the opener, after the first objection, and at the close.
4. He logs the outcome and ends the call.
5. The debrief shows duration, how far the call got, the objections raised, and a follow-up email he can copy.
6. He saves the call; it appears in the call list.

If that loop works on a real call, v1 is done. Everything else is later.

## 4. Scope

### In

- Call sheet: prospect, company, role, trigger, offer, price, goal.
- An opener, three discovery questions, three objection responses, and a close, assembled from the call sheet.
- Live mic capture with browser speech recognition.
- Live transcript: one stream, timestamped.
- Cue engine: stage cues, keyword-triggered objection cards, manual override.
- Call timer, listening status, mic level.
- Call-shape tracker: Opener → Discovery → Objection → Next step.
- Outcome logging and notes.
- Debrief: duration, stages, objections, notes, follow-up email draft.
- Local call history.
- Focus mode for vertical recording.

### Out

- Telephony, dialer, CRM, calendar sync.
- Recording or storing call audio.
- Speaker diarization ("you" vs "them").
- Accounts, teams, cloud sync, billing.
- Landing page, waitlist, marketing assets.
- Mobile layout below 768px. The app is used on a laptop.
- An LLM dependency. Optional later; v1 must run with no API keys.

## 5. Mechanics

### 5.1 Audio

Default microphone. For a real call, put the phone on speaker near the laptop, or route call audio into the default input with a loopback device. v1 does not select devices; it uses whatever the OS default input is. Device pickers are a later feature, and the recording only needs one working path.

The app does not record or upload audio. Speech recognition is provided by the browser (Chrome/Edge), which sends audio to its speech service. The call sheet footer says: **"Speech recognition runs in your browser. Saasly doesn't store call audio."**

> **Audio Lab exception (2026-12-03):** it records a local in-memory copy and sends five-second chunks to the transcription boundary; it does not store call audio. The default-input and browser-speech description below applies to the downstream cockpit.

### 5.2 Transcription

> **Audio Lab note (2026-12-03):** the Audio Lab does not use this browser-only path by default. It sends five-second per-channel chunks to the transcription boundary; the browser path is the fallback when the local provider is unavailable.

`webkitSpeechRecognition`, continuous, interim results, `en-US`.

- On a final result, append the text with the call timestamp.
- Show interim text in muted color until it settles.
- On `end`, restart while the call is live (Chrome stops after silence).
- On `error` (`not-allowed`, `no-speech`, `network`), show a status in the top bar, not a modal.
- If the mic is blocked, the call can still run in manual mode: timer, cues, checklist, notes.

Limits: no diarization, proper nouns will be wrong, needs a network connection, Chrome/Edge only. The UI treats the transcript as ambient context, not the product. **The cue card is the hero.**

### 5.3 Cue engine

Deterministic. Two inputs: elapsed time/stage and transcript keywords.

| Stage | Enter when | Primary cue |
|---|---|---|
| Opener | call start | the opening line |
| Discovery | 45s, or the "who are you" objection handled | the first unasked discovery question |
| Objection | keyword hit | the matching objection response |
| Next step | 6 min, or a buying signal ("sounds interesting", "how much", "send me") | the close |

Minimum keyword map:

- price / cost / expensive / budget → **Too expensive**
- already / we use / current vendor / have a system → **Already have something**
- email / send info / one-pager → **Send me an email**
- busy / call back / later → **Not a good time**
- not interested / no thanks → **Not interested**
- who are you / what company → **Who are you?**
- "he's not available" / "she's in a meeting" → **Gatekeeper**

Behavior: a triggered objection owns the card for 25 seconds or until dismissed, then the stage cue returns. One card at a time.

Manual controls: `↑/↓` cycles cues, `1–6` pins an objection, `Esc` dismisses, `Space` marks a moment in the transcript, `F` toggles focus mode. Every trigger is logged for the debrief.

Why deterministic: it costs nothing, never hallucinates, and is reliable on camera. An intelligence layer can replace it later without changing the UI.

### 5.4 Debrief

Built from facts, not a model:

- Duration, outcome, stages reached.
- Objections triggered, in order, with timestamps.
- Notes and marked moments.
- Follow-up email: a template filled with the prospect's first name, the agreed next step, and the objection discussed. Editable, with a copy button.

### 5.5 Storage

`localStorage`, key `saasly.calls.v1`: an array of calls. No audio. No data beyond what he typed. "Clear all calls" on the call list. No export in v1.

## 6. Screens

### 6.1 Call sheet (`/`)

```
┌────────────────────────────────────────────────────────────┐
│ Saasly Sells                                     Calls (3)  │
├────────────────────────────────────────────────────────────┤
│ NEW CALL                                                   │
│ Who are you calling?                                       │
│ [ Dana Whitfield         ]  [ Head of Ops               ]  │
│ [ Acme Logistics         ]  [ acme.com                  ]  │
│                                                            │
│ Why now?                                                   │
│ [ They just opened a second warehouse...                ]  │
│                                                            │
│ What are you selling?                                      │
│ [ Booked-out intake audits for 3PLs       ]  [ $4,500 ]    │
│                                                            │
│ Goal for this call:  (•) Book a 20-min audit  ( ) Callback │
│                                                            │
│ YOUR OPENING LINE                           [Another take] │
│ "Dana — Sam from Saasly Sells. I'll be quick: you just..."  │
│                                                            │
│ QUESTIONS YOU'LL ASK                                       │
│ 1. How are you handling intake today?                      │
│ 2. What breaks when volume spikes?                         │
│ 3. Who else feels that?                                    │
│                                                            │
│ [ Start call → ]                                           │
│ Speech recognition runs in your browser. Saasly doesn't     │
│ store call audio.                          v0.1 · rules    │
└────────────────────────────────────────────────────────────┘
```

The opener and questions are templates with slots, not generated text. "Another take" cycles two or three phrasings.

### 6.2 Live cockpit (`/call`)

Fixed height, no page scroll.

```
┌──────────────────────────────────────────────────────────────┐
│ ● LIVE   Dana Whitfield · Acme Logistics       04:12  [End]  │
├───────────────────────────────────┬──────────────────────────┤
│ TRANSCRIPT                        │ NEXT BEST LINE           │
│                                   │ ┌──────────────────────┐ │
│ 00:04  Dana? Sam from Saasly...    │ │ "Totally fair — I'm  │ │
│ 00:09  Sorry, who is this?        │ │ not asking you to    │ │
│ 00:12  Sam. I work with 3PLs...   │ │ replace it. Where    │ │
│ 00:19  We already have a system.  │ │ does it still drop   │ │
│ 00:24  It works fine, we just—    │ │ the ball?"           │ │
│                                   │ └──────────────────────┘ │
│                                   │ They said "already have  │
│                                   │ a system."               │
│                                   │                          │
│                                   │ IF THEY SAY…             │
│                                   │ Too expensive         ›  │
│                                   │ Send me an email      ›  │
│                                   │ Not a good time       ›  │
│                                   │                          │
│                                   │ CALL SHAPE               │
│                                   │ ✓ Opener                 │
│                                   │ ● Discovery              │
│                                   │ ○ Objection              │
│                                   │ ○ Next step              │
├───────────────────────────────────┴──────────────────────────┤
│ [Booked] [Callback] [Not now]    Notes…       Space = mark   │
└──────────────────────────────────────────────────────────────┘
```

- Mic level is a thin bar under the top bar.
- The active objection is white; the rest are muted.
- **Focus mode** hides the transcript and the objection list, and centers the timer, status, cue card, and stage. It is the 9:16 shot.
- No visual reference is approved. `docs/v1-mockup.html` was rejected and must not be used as the design.

### 6.3 Debrief

```
CALL ENDED · 07:41                     Outcome: Callback

WHAT HAPPENED
Stages      Opener ✓   Discovery ✓   Objection ✓   Next step ✓
Objections  "Already have something" 02:10
            "Send me an email" 05:32

YOUR NOTES
[ ... ]

FOLLOW-UP EMAIL                                      [Copy]
Subject: The intake audit we talked about
...
[ Save call ]   [ Discard ]
```

### 6.4 Calls (`/calls`)

Newest first: name, company, date, duration, outcome, next step. Click a row for the saved debrief. Empty state: "No calls yet. Your first one will show up here."

## 7. Visual system

One theme: black cockpit. The product is used in focus, and dark reads better in a vertical crop.

| Token | Value |
|---|---|
| bg | `#000000` |
| surface | `#0A0A0A` |
| raised | `#111111` |
| border | `#232323` |
| text | `#F5F5F5` |
| muted | `#8C8C8C` |
| accent | `#5FF90B` |

**Type:** Geist Sans for UI, transcript, and cue; Geist Mono for labels, timer, and timestamps. Record this in `brand/BRAND.md`.

**Scale:**

- Cue: 30/36, weight 500.
- Transcript: 16/26.
- Labels: 11 mono, uppercase, tracking `0.08em`, muted.
- Timer: 20 mono, tabular.

**Layout:** 24px gutter, 32px page padding, 440px right rail on the cockpit. Fixed viewport on the live screen.

**Components:** StatusDot, Timer, TranscriptLine, CueCard, ObjectionRow, StageList, OutcomeBar, Button, Field, CallRow.

**Accent rules:** green only for the live dot, the active stage, the cue card's 2px left border, and the primary button. Never a green panel. Never green body text. Stay under ~15% of the screen.

**Motion:** 120ms fade/slide when the cue changes. The mic level is the only continuous animation. `prefers-reduced-motion` removes the cue transition. No intro animation.

## 8. Copy deck

- App name: **Saasly Sells**
- Setup title: **New call**
- Start: **Start call**
- Status: **Listening** / **Paused** / **Mic blocked**
- Cue label: **Next best line**
- Objections: **If they say…**
- Stages: **Opener**, **Discovery**, **Objection**, **Next step**
- End: **End call**
- Debrief: **Call ended**
- Empty calls: **No calls yet. Your first one will show up here.**
- Privacy: **Speech recognition runs in your browser. Saasly doesn't store call audio.**
- Footer: **v0.1 — rules-based cues.**

Voice: plain, first person, no exclamation marks, no "supercharge", no "AI-powered".

## 9. Data model

```ts
type Outcome = "booked" | "callback" | "not-now" | "no-answer";
type Stage = "opener" | "discovery" | "objection" | "next-step";

type Prospect = {
  name: string;
  role: string;
  company: string;
  website: string;
  trigger: string;
  offer: string;
  price: string;
  goal: "book" | "callback";
};

type Cue = {
  id: string;
  kind: "opener" | "question" | "objection" | "close";
  label: string;
  line: string;
  trigger?: string[];
};

type TranscriptLine = { at: number; text: string };

type Call = {
  id: string;
  startedAt: string;
  durationSec: number;
  prospect: Prospect;
  transcript: TranscriptLine[];
  objections: string[];
  stages: Stage[];
  notes: string;
  outcome: Outcome;
  nextStep: string;
  followUp: string;
};
```

## 10. Tech

- Next.js App Router, TypeScript, Tailwind. No UI library.
- One client state machine on `/`: `setup → live → debrief`. `/calls` for history.
- `lib/speech.ts` wraps `webkitSpeechRecognition` behind a hook.
- `lib/cues.ts` holds templates, the keyword map, and stage rules.
- `lib/summary.ts` builds the debrief and follow-up email.
- `lib/storage.ts` handles localStorage.
- Fonts via `next/font/google`: Geist, Geist Mono.
- No env vars, no server routes, no database.
- Chrome/Edge desktop. Show a notice on unsupported browsers.

## 11. Build order

1. Tokens, shell, call sheet.
2. Speech hook, timer, transcript.
3. Cue engine, stage tracker, manual controls.
4. Debrief, storage, call list.
5. Focus mode, keyboard, polish.
6. Dry run: record a 5-minute roleplay; fix anything that reads badly on camera.

## 12. Definition of done

- [ ] Works in Chrome with no API keys and no login.
- [ ] A real 5+ minute call produces a usable cue sequence and an accurate debrief.
- [ ] A viewer understands the product from 30 seconds of silent footage.
- [ ] The cue card is legible in a 9:16 crop.
- [ ] No invented names, logos, metrics, or screenshots.
- [ ] `npm run build`, `npm run lint`, and `npm run typecheck` pass.
- [ ] One recorded take is saved locally for review.

## 13. Risks

| Risk | Handling |
|---|---|
| Speech recognition misses keywords | Manual cue keys; the cue card is primary, the transcript secondary |
| Chrome-only | Accepted for v1; the app is for the founder |
| Speakerphone audio is poor | Test before the real call; use loopback if needed |
| Cues feel canned | Tie the script library to the real offer; the debrief is fact-based |
| Consent | Use the consent line in `docs/PLAN.md`; no published audio without a release |
| Scope creep | No landing page, no LLM, no dashboard in this phase |

## 14. Open questions

1. Is there a real prospect lined up, or a roleplay partner for the first take?
2. Speakerphone or loopback for the call audio?
3. First segment for the script library: agencies, SaaS, or trades?
4. Does the debrief need to write the follow-up email, or is the summary enough?

## 15. What comes after

The landing page and waitlist (Phase B in `docs/PLAYBOOK.md`). Once consent is in place, the page's hero can use a still from the cockpit and a real call debrief as proof.
